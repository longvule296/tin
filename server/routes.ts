import crypto from 'crypto';
import express, { type Express, type Request, type Response } from 'express';
import { getDb } from './db.ts';
import { seedDatabaseIfEmpty } from './seed.ts';
import {
  getAdminCredentialState,
  hashSecret,
  requireAdmin,
  requireAuth,
  signSessionToken,
  verifyAdminNote,
  type AuthenticatedRequest,
} from './auth.ts';
import { getFullMindMapPayload, getNodeById, getRecentUsers } from './repository.ts';
import type { AnimationPreset, UserRole } from '../src/types/mindmap.ts';

const VALID_ANIMATIONS = new Set<AnimationPreset>([
  'fade',
  'slide',
  'zoom',
  'blur',
  'scale',
  'rotate',
  'glitch',
  'cinematic',
  'typewriter',
  'flip',
  'particles',
]);

function isSafeImageOrAudioUrl(url: string): boolean {
  if (url === '') return true;
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/api/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function setSessionCookie(res: Response, token: string, req: Request): void {
  const isHttps =
    req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
  res.cookie('lsd_session', token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: isHttps ? true : undefined,
    maxAge: 1000 * 60 * 60 * 12,
    path: '/',
  });
}

export function registerApiRoutes(app: Express): void {
  const api = express.Router();

  // Health check
  api.get('/health', async (_req: Request, res: Response) => {
    try {
      const db = await getDb();
      await seedDatabaseIfEmpty(db, false);
      res.json({ ok: true, driver: db.driver });
    } catch (err) {
      res.status(500).json({ ok: false, error: 'Lỗi kết nối cơ sở dữ liệu.' });
    }
  });

  // Auth status (safe metadata only, never exposes secrets)
  api.get('/auth/setup-status', async (_req: Request, res: Response) => {
    try {
      const state = await getAdminCredentialState();
      res.json({
        adminConfigured: state.adminConfigured,
        hasEnvSecret: state.hasEnvSecret,
      });
    } catch {
      res.status(500).json({ error: 'Không thể kiểm tra trạng thái xác thực.' });
    }
  });

  // One-time first-run admin Note setup when ADMIN_NOTE env var is not configured
  api.post('/auth/setup-admin', async (req: Request, res: Response) => {
    try {
      const state = await getAdminCredentialState();
      if (state.adminConfigured) {
        res.status(409).json({
          error: 'Mã quản trị đã được thiết lập trước đó.',
        });
        return;
      }
      const note = typeof req.body?.note === 'string' ? req.body.note.trim() : '';
      if (note.length < 3 || note.length > 64) {
        res.status(400).json({
          error: 'Mã Note quản trị phải từ 3 đến 64 ký tự.',
        });
        return;
      }
      const db = await getDb();
      const hashed = hashSecret(note);
      const now = new Date().toISOString();
      await db.run(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES ('adminCredentialHash', ?, ?)
         ON CONFLICT (key) DO NOTHING`,
        [hashed, now]
      );
      res.json({ ok: true, message: 'Đã thiết lập mã Note quản trị thành công.' });
    } catch {
      res.status(500).json({ error: 'Không thể thiết lập mã Note quản trị.' });
    }
  });

  // Login endpoint (determines USER vs ADMIN strictly on server)
  api.post('/auth/login', async (req: Request, res: Response) => {
    try {
      const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
      const rawNote = typeof req.body?.note === 'string' ? req.body.note.trim() : '';

      if (!rawName || rawName.length < 1 || rawName.length > 80) {
        res.status(400).json({ error: 'Vui lòng nhập họ và tên hợp lệ (tối đa 80 ký tự).' });
        return;
      }

      let role: UserRole = 'user';
      if (rawNote.length > 0) {
        const state = await getAdminCredentialState();
        if (!state.adminConfigured) {
          res.status(400).json({
            error:
              'Mã Note quản trị chưa được thiết lập trên máy chủ. Hãy sử dụng mục thiết lập mã quản trị lần đầu hoặc cấu hình ADMIN_NOTE.',
          });
          return;
        }
        const isValidAdmin = await verifyAdminNote(rawNote);
        if (!isValidAdmin) {
          res.status(401).json({
            error: 'Mã Note không chính xác. Để truy cập với tư cách người xem, vui lòng để trống ô Note.',
          });
          return;
        }
        role = 'admin';
      }

      const db = await getDb();
      const userId = `usr_${crypto.randomUUID()}`;
      const now = new Date().toISOString();
      await db.run(
        `INSERT INTO users (id, name, role, last_login_at) VALUES (?, ?, ?, ?)`,
        [userId, rawName, role, now]
      );

      const user = { id: userId, name: rawName, role };
      const token = signSessionToken(user);
      setSessionCookie(res, token, req);

      res.json({ user, token });
    } catch {
      res.status(500).json({ error: 'Lỗi máy chủ khi đăng nhập.' });
    }
  });

  api.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Chưa đăng nhập.' });
      return;
    }
    res.json({
      user: {
        id: req.authUser.sub,
        name: req.authUser.name,
        role: req.authUser.role,
      },
    });
  });

  api.post('/auth/logout', (req: Request, res: Response) => {
    const isHttps =
      req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
    res.clearCookie('lsd_session', {
      httpOnly: true,
      secure: isHttps,
      sameSite: isHttps ? 'none' : 'lax',
      path: '/',
    });
    res.json({ ok: true });
  });

  // Public read: full mindmap state from DB
  api.get('/mindmap', async (_req: Request, res: Response) => {
    try {
      const payload = await getFullMindMapPayload();
      res.json(payload);
    } catch {
      res.status(500).json({ error: 'Không thể tải dữ liệu sơ đồ tư duy.' });
    }
  });

  // Public read: uploaded image assets stored in DB
  api.get('/assets/:id', async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
      if (!id) {
        res.status(400).send('Bad asset id');
        return;
      }
      const db = await getDb();
      const row = await db.get<{ mime_type: string; data: Buffer | Uint8Array }>(
        'SELECT mime_type, data FROM uploaded_assets WHERE id = ?',
        [id]
      );
      if (!row) {
        res.status(404).send('Not found');
        return;
      }
      res.setHeader('Content-Type', row.mime_type);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(Buffer.from(row.data));
    } catch {
      res.status(500).send('Server error');
    }
  });

  // =========================================================================
  // PROTECTED ADMIN ROUTES (requireAdmin)
  // =========================================================================

  api.get('/admin/overview', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const payload = await getFullMindMapPayload();
      const recentUsers = await getRecentUsers(12);
      const branches = payload.nodes.filter((n) => !n.parentId);
      const subNodes = payload.nodes.filter((n) => Boolean(n.parentId));
      res.json({
        stats: {
          branchCount: branches.length,
          subNodeCount: subNodes.length,
          imageCount: payload.images.length,
          backgroundCount: payload.backgrounds.length,
        },
        recentUsers,
      });
    } catch {
      res.status(500).json({ error: 'Không thể tải thống kê quản trị.' });
    }
  });

  // Create new node (major branch or sub-node)
  api.post('/admin/nodes', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const parentId =
        typeof req.body?.parentId === 'string' && req.body.parentId.trim().length > 0
          ? req.body.parentId.trim()
          : null;
      const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
      const shortLabel =
        typeof req.body?.shortLabel === 'string' ? req.body.shortLabel.trim() : '';
      const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
      const yearBadge =
        typeof req.body?.yearBadge === 'string' ? req.body.yearBadge.trim() : '';
      const imageUrl = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';
      const animationRaw =
        typeof req.body?.animation === 'string' ? req.body.animation.trim() : 'cinematic';
      const color = typeof req.body?.color === 'string' ? req.body.color.trim() : '#B91C1C';
      const positionHint =
        typeof req.body?.positionHint === 'string' ? req.body.positionHint.trim() : 'auto';

      if (!title || title.length > 200) {
        res.status(400).json({ error: 'Tiêu đề nhánh không hợp lệ (1–200 ký tự).' });
        return;
      }
      if (!content || content.length > 3000) {
        res.status(400).json({ error: 'Nội dung nhánh không hợp lệ (1–3000 ký tự).' });
        return;
      }
      if (!isSafeImageOrAudioUrl(imageUrl)) {
        res.status(400).json({ error: 'URL hình ảnh không hợp lệ.' });
        return;
      }

      const db = await getDb();
      if (parentId) {
        const parent = await getNodeById(parentId);
        if (!parent) {
          res.status(404).json({ error: 'Không tìm thấy nhánh cha.' });
          return;
        }
      }

      const animation: AnimationPreset = VALID_ANIMATIONS.has(animationRaw as AnimationPreset)
        ? (animationRaw as AnimationPreset)
        : 'cinematic';

      const maxRow = parentId
        ? await db.get<{ max_order: number }>(
            'SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM mindmap_nodes WHERE parent_id = ?',
            [parentId]
          )
        : await db.get<{ max_order: number }>(
            'SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM mindmap_nodes WHERE parent_id IS NULL'
          );

      const order =
        typeof req.body?.order === 'number' && Number.isFinite(req.body.order)
          ? Math.max(0, Math.round(req.body.order))
          : Number(maxRow?.max_order || 0) + 1;

      const id = `${parentId ? 'sub' : 'branch'}-${crypto.randomUUID().slice(0, 8)}`;
      const now = new Date().toISOString();

      await db.run(
        `INSERT INTO mindmap_nodes
         (id, parent_id, title, short_label, content, year_badge, image_url, animation, color, sort_order, position_hint, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          parentId,
          title,
          shortLabel || title.slice(0, 32),
          content,
          yearBadge,
          imageUrl,
          animation,
          /^#[0-9A-Fa-f]{6}$/.test(color) ? color : '#B91C1C',
          order,
          positionHint,
          now,
          now,
        ]
      );

      // If creating a major branch, also add a default background target for it
      if (!parentId) {
        await db.run(
          `INSERT INTO backgrounds (id, target, label, image_url, overlay_opacity, updated_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT (target) DO NOTHING`,
          [
            `bg-${id}`,
            id,
            `Nền chuyển cảnh: ${title.slice(0, 32)}`,
            imageUrl || '/src/assets/images/vietnam_history_backdrop_1795686903268.jpg',
            0.76,
            now,
          ]
        );
      }

      const created = await getNodeById(id);
      res.status(201).json({ node: created });
    } catch {
      res.status(500).json({ error: 'Không thể tạo nhánh mới.' });
    }
  });

  // Partial update of a node (preserves all fields not included in request body!)
  api.put('/admin/nodes/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const id = String(req.params.id || '');
      const existing = await getNodeById(id);
      if (!existing) {
        res.status(404).json({ error: 'Không tìm thấy nhánh cần cập nhật.' });
        return;
      }

      const title =
        typeof req.body?.title === 'string' ? req.body.title.trim() : existing.title;
      const shortLabel =
        typeof req.body?.shortLabel === 'string'
          ? req.body.shortLabel.trim()
          : existing.shortLabel;
      const content =
        typeof req.body?.content === 'string' ? req.body.content.trim() : existing.content;
      const yearBadge =
        typeof req.body?.yearBadge === 'string' ? req.body.yearBadge.trim() : existing.yearBadge;
      const imageUrl =
        typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : existing.imageUrl;
      const animationRaw =
        typeof req.body?.animation === 'string' ? req.body.animation.trim() : existing.animation;
      const color =
        typeof req.body?.color === 'string' && /^#[0-9A-Fa-f]{6}$/.test(req.body.color.trim())
          ? req.body.color.trim()
          : existing.color;
      const order =
        typeof req.body?.order === 'number' && Number.isFinite(req.body.order)
          ? Math.max(0, Math.round(req.body.order))
          : existing.order;
      const positionHint =
        typeof req.body?.positionHint === 'string'
          ? req.body.positionHint.trim()
          : existing.positionHint;

      if (!title || title.length > 200) {
        res.status(400).json({ error: 'Tiêu đề không hợp lệ.' });
        return;
      }
      if (!content || content.length > 3000) {
        res.status(400).json({ error: 'Nội dung không hợp lệ.' });
        return;
      }
      if (!isSafeImageOrAudioUrl(imageUrl)) {
        res.status(400).json({ error: 'URL hình ảnh không hợp lệ.' });
        return;
      }

      const animation: AnimationPreset = VALID_ANIMATIONS.has(animationRaw as AnimationPreset)
        ? (animationRaw as AnimationPreset)
        : existing.animation;

      const db = await getDb();
      const now = new Date().toISOString();
      await db.run(
        `UPDATE mindmap_nodes
         SET title = ?, short_label = ?, content = ?, year_badge = ?, image_url = ?,
             animation = ?, color = ?, sort_order = ?, position_hint = ?, updated_at = ?
         WHERE id = ?`,
        [
          title,
          shortLabel,
          content,
          yearBadge,
          imageUrl,
          animation,
          color,
          order,
          positionHint,
          now,
          id,
        ]
      );

      const updated = await getNodeById(id);
      res.json({ node: updated });
    } catch {
      res.status(500).json({ error: 'Không thể cập nhật nhánh.' });
    }
  });

  // Reorder nodes
  api.put('/admin/nodes-reorder', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const items = Array.isArray(req.body?.items) ? req.body.items : null;
      if (!items) {
        res.status(400).json({ error: 'Danh sách sắp xếp không hợp lệ.' });
        return;
      }
      const db = await getDb();
      const now = new Date().toISOString();
      for (const item of items) {
        if (
          item &&
          typeof item.id === 'string' &&
          typeof item.order === 'number' &&
          Number.isFinite(item.order)
        ) {
          await db.run(
            'UPDATE mindmap_nodes SET sort_order = ?, updated_at = ? WHERE id = ?',
            [Math.round(item.order), now, item.id]
          );
        }
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Không thể cập nhật thứ tự nhánh.' });
    }
  });

  // Delete node (and its children if major branch)
  api.delete('/admin/nodes/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const id = String(req.params.id || '');
      const existing = await getNodeById(id);
      if (!existing) {
        res.status(404).json({ error: 'Không tìm thấy nhánh cần xóa.' });
        return;
      }
      const db = await getDb();
      await db.run('DELETE FROM mindmap_nodes WHERE parent_id = ?', [id]);
      await db.run('DELETE FROM mindmap_nodes WHERE id = ?', [id]);
      if (!existing.parentId) {
        await db.run('DELETE FROM backgrounds WHERE target = ?', [id]);
      }
      res.json({ ok: true, deletedId: id });
    } catch {
      res.status(500).json({ error: 'Không thể xóa nhánh.' });
    }
  });

  // Add gallery image by URL
  api.post('/admin/images', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
      const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      const altText = typeof req.body?.altText === 'string' ? req.body.altText.trim() : '';
      const category =
        typeof req.body?.category === 'string' ? req.body.category.trim() : 'history';

      if (!title || title.length > 150) {
        res.status(400).json({ error: 'Vui lòng nhập tên hình ảnh (1–150 ký tự).' });
        return;
      }
      if (!url || !isSafeImageOrAudioUrl(url)) {
        res.status(400).json({ error: 'Đường dẫn hình ảnh không hợp lệ (chỉ chấp nhận http/https hoặc ảnh nội bộ).' });
        return;
      }

      const db = await getDb();
      const id = `img-${crypto.randomUUID().slice(0, 8)}`;
      const now = new Date().toISOString();
      await db.run(
        `INSERT INTO images (id, title, url, alt_text, category, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, title, url, altText || title, category, now]
      );

      res.status(201).json({
        image: { id, title, url, altText: altText || title, category, createdAt: now },
      });
    } catch {
      res.status(500).json({ error: 'Không thể thêm hình ảnh.' });
    }
  });

  // Upload image binary via base64 JSON payload (safe, DB-persisted)
  api.post('/admin/images/upload', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const title = typeof req.body?.title === 'string' ? req.body.title.trim() : 'Ảnh tải lên';
      const altText = typeof req.body?.altText === 'string' ? req.body.altText.trim() : title;
      const category =
        typeof req.body?.category === 'string' ? req.body.category.trim() : 'history';
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';

      const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        res.status(400).json({
          error: 'Định dạng ảnh không hợp lệ. Chỉ hỗ trợ PNG, JPG, WEBP, GIF.',
        });
        return;
      }

      const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.byteLength === 0 || buffer.byteLength > 3 * 1024 * 1024) {
        res.status(400).json({ error: 'Kích thước ảnh vượt quá giới hạn 3MB.' });
        return;
      }

      const db = await getDb();
      const assetId = `asset_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
      const now = new Date().toISOString();
      await db.run(
        'INSERT INTO uploaded_assets (id, mime_type, data, created_at) VALUES (?, ?, ?, ?)',
        [assetId, mimeType, buffer, now]
      );

      const url = `/api/assets/${assetId}`;
      const imageId = `img-${crypto.randomUUID().slice(0, 8)}`;
      await db.run(
        `INSERT INTO images (id, title, url, alt_text, category, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [imageId, title.slice(0, 150), url, altText.slice(0, 200), category, now]
      );

      res.status(201).json({
        image: {
          id: imageId,
          title: title.slice(0, 150),
          url,
          altText: altText.slice(0, 200),
          category,
          createdAt: now,
        },
      });
    } catch {
      res.status(500).json({ error: 'Lỗi khi tải ảnh lên máy chủ.' });
    }
  });

  // Delete image
  api.delete('/admin/images/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const id = String(req.params.id || '');
      const db = await getDb();
      const img = await db.get<{ id: string; url: string }>(
        'SELECT id, url FROM images WHERE id = ?',
        [id]
      );
      if (!img) {
        res.status(404).json({ error: 'Không tìm thấy hình ảnh.' });
        return;
      }
      await db.run('DELETE FROM images WHERE id = ?', [id]);
      if (img.url.startsWith('/api/assets/')) {
        const assetId = img.url.replace('/api/assets/', '');
        await db.run('DELETE FROM uploaded_assets WHERE id = ?', [assetId]);
      }
      res.json({ ok: true, deletedId: id });
    } catch {
      res.status(500).json({ error: 'Không thể xóa hình ảnh.' });
    }
  });

  // Update settings, backgrounds, and animations (partial updates supported)
  api.put('/admin/settings', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const db = await getDb();
      const now = new Date().toISOString();

      // 1. Site settings partial update
      if (req.body?.settings && typeof req.body.settings === 'object') {
        const allowedKeys = new Set([
          'siteTitle',
          'subtitle',
          'centerNodeTitle',
          'centerNodeSubtitle',
          'sovereigntyTitle',
          'sovereigntyText',
          'sovereigntyImage',
          'audioEnabled',
          'audioUrl',
          'audioVolume',
        ]);
        for (const [key, value] of Object.entries(req.body.settings)) {
          if (!allowedKeys.has(key)) continue;
          if ((key === 'sovereigntyImage' || key === 'audioUrl') && typeof value === 'string') {
            if (!isSafeImageOrAudioUrl(value)) {
              res.status(400).json({ error: `Đường dẫn ${key} không hợp lệ.` });
              return;
            }
          }
          await db.run(
            `INSERT INTO site_settings (key, value, updated_at)
             VALUES (?, ?, ?)
             ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
            [key, JSON.stringify(value), now]
          );
        }
      }

      // 2. Background updates
      if (Array.isArray(req.body?.backgrounds)) {
        for (const bg of req.body.backgrounds) {
          if (!bg || typeof bg.target !== 'string') continue;
          const imageUrl = typeof bg.imageUrl === 'string' ? bg.imageUrl.trim() : '';
          if (!isSafeImageOrAudioUrl(imageUrl)) {
            res.status(400).json({ error: `URL nền cho ${bg.target} không hợp lệ.` });
            return;
          }
          const opacity =
            typeof bg.overlayOpacity === 'number' && Number.isFinite(bg.overlayOpacity)
              ? Math.min(0.95, Math.max(0.2, bg.overlayOpacity))
              : 0.76;
          await db.run(
            `UPDATE backgrounds SET image_url = ?, overlay_opacity = ?, updated_at = ? WHERE target = ?`,
            [imageUrl, opacity, now, bg.target]
          );
        }
      }

      // 3. Animation updates
      if (Array.isArray(req.body?.animations)) {
        for (const anim of req.body.animations) {
          if (!anim || typeof anim.target !== 'string') continue;
          const preset = VALID_ANIMATIONS.has(anim.preset) ? anim.preset : 'cinematic';
          const durationMs =
            typeof anim.durationMs === 'number' && Number.isFinite(anim.durationMs)
              ? Math.min(2000, Math.max(150, Math.round(anim.durationMs)))
              : 500;
          await db.run(
            `UPDATE animations SET preset = ?, duration_ms = ?, updated_at = ? WHERE target = ?`,
            [preset, durationMs, now, anim.target]
          );
        }
      }

      const payload = await getFullMindMapPayload();
      res.json(payload);
    } catch {
      res.status(500).json({ error: 'Không thể lưu cấu hình hệ thống.' });
    }
  });

  // Restore default historical data
  api.post('/admin/reset-defaults', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const db = await getDb();
      await seedDatabaseIfEmpty(db, true);
      const payload = await getFullMindMapPayload();
      res.json(payload);
    } catch {
      res.status(500).json({ error: 'Không thể khôi phục dữ liệu mặc định.' });
    }
  });

  app.use('/api', api);
}
