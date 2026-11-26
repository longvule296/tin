import { getDb } from './db.ts';
import { DEFAULT_SITE_SETTINGS, seedDatabaseIfEmpty } from './seed.ts';
import type {
  AnimationConfig,
  AnimationPreset,
  BackgroundConfig,
  GalleryImage,
  MindMapNode,
  MindMapPayload,
  SiteSettings,
} from '../src/types/mindmap.ts';

interface RawNodeRow {
  id: string;
  parent_id: string | null;
  title: string;
  short_label: string;
  content: string;
  year_badge: string;
  image_url: string;
  animation: string;
  color: string;
  sort_order: number;
  position_hint: string;
  created_at: string;
  updated_at: string;
}

interface RawImageRow {
  id: string;
  title: string;
  url: string;
  alt_text: string;
  category: string;
  created_at: string;
}

interface RawBgRow {
  id: string;
  target: string;
  label: string;
  image_url: string;
  overlay_opacity: number;
  updated_at: string;
}

interface RawAnimRow {
  id: string;
  target: string;
  label: string;
  preset: string;
  duration_ms: number;
  updated_at: string;
}

function mapNode(row: RawNodeRow): MindMapNode {
  return {
    id: row.id,
    parentId: row.parent_id,
    title: row.title,
    shortLabel: row.short_label,
    content: row.content,
    yearBadge: row.year_badge,
    imageUrl: row.image_url,
    animation: (row.animation as AnimationPreset) || 'cinematic',
    color: row.color || '#B91C1C',
    order: Number(row.sort_order) || 0,
    positionHint: row.position_hint || 'auto',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getFullMindMapPayload(): Promise<MindMapPayload> {
  const db = await getDb();
  await seedDatabaseIfEmpty(db, false);

  const settingsRows = await db.query<{ key: string; value: string }>(
    "SELECT key, value FROM site_settings WHERE key != 'adminCredentialHash'"
  );
  const settings: SiteSettings = { ...DEFAULT_SITE_SETTINGS };
  for (const row of settingsRows) {
    if (row.key in settings) {
      try {
        (settings as unknown as Record<string, unknown>)[row.key] = JSON.parse(row.value);
      } catch {
        (settings as unknown as Record<string, unknown>)[row.key] = row.value;
      }
    }
  }

  const nodeRows = await db.query<RawNodeRow>(
    'SELECT * FROM mindmap_nodes ORDER BY sort_order ASC, created_at ASC'
  );
  const imageRows = await db.query<RawImageRow>(
    'SELECT * FROM images ORDER BY created_at DESC'
  );
  const bgRows = await db.query<RawBgRow>(
    'SELECT * FROM backgrounds ORDER BY id ASC'
  );
  const animRows = await db.query<RawAnimRow>(
    'SELECT * FROM animations ORDER BY id ASC'
  );

  return {
    settings,
    nodes: nodeRows.map(mapNode),
    images: imageRows.map((r) => ({
      id: r.id,
      title: r.title,
      url: r.url,
      altText: r.alt_text,
      category: r.category,
      createdAt: r.created_at,
    })),
    backgrounds: bgRows.map((r) => ({
      id: r.id,
      target: r.target,
      label: r.label,
      imageUrl: r.image_url,
      overlayOpacity: Number(r.overlay_opacity),
      updatedAt: r.updated_at,
    })),
    animations: animRows.map((r) => ({
      id: r.id,
      target: r.target,
      label: r.label,
      preset: (r.preset as AnimationPreset) || 'cinematic',
      durationMs: Number(r.duration_ms) || 500,
      updatedAt: r.updated_at,
    })),
  };
}

export async function getNodeById(id: string): Promise<MindMapNode | null> {
  const db = await getDb();
  const row = await db.get<RawNodeRow>('SELECT * FROM mindmap_nodes WHERE id = ?', [id]);
  return row ? mapNode(row) : null;
}

export async function getRecentUsers(limit = 15): Promise<
  { id: string; name: string; role: string; lastLoginAt: string }[]
> {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    name: string;
    role: string;
    last_login_at: string;
  }>('SELECT id, name, role, last_login_at FROM users ORDER BY last_login_at DESC LIMIT ?', [
    limit,
  ]);
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    role: r.role,
    lastLoginAt: r.last_login_at,
  }));
}
