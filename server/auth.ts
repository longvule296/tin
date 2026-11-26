import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { getDb } from './db.ts';
import type { AuthUser, UserRole } from '../src/types/mindmap.ts';

// In-memory fallback signing secret if SESSION_SECRET is not provided via environment
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET;
  if (envSecret && envSecret.trim().length >= 16) {
    return envSecret.trim();
  }
  return EPHEMERAL_SESSION_SECRET;
}

export interface SessionTokenPayload {
  sub: string;
  name: string;
  role: UserRole;
  exp: number;
}

export function signSessionToken(user: AuthUser): string {
  const payload: SessionTokenPayload = {
    sub: user.id,
    name: user.name,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const bufA = Buffer.from(providedSig, 'utf8');
  const bufB = Buffer.from(expectedSig, 'utf8');
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionTokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    if (parsed.role !== 'admin' && parsed.role !== 'user') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyHashedSecret(secret: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(secret, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export async function getAdminCredentialState(): Promise<{
  hasEnvSecret: boolean;
  hasDbHash: boolean;
  adminConfigured: boolean;
}> {
  const envNote = process.env.ADMIN_NOTE?.trim() || '';
  if (envNote.length > 0) {
    return { hasEnvSecret: true, hasDbHash: false, adminConfigured: true };
  }
  const db = await getDb();
  const row = await db.get<{ value: string }>(
    "SELECT value FROM site_settings WHERE key = 'adminCredentialHash'"
  );
  const hasDbHash = Boolean(row && row.value && row.value.length > 10);
  return { hasEnvSecret: false, hasDbHash, adminConfigured: hasDbHash };
}

export async function verifyAdminNote(submittedNote: string): Promise<boolean> {
  const envNote = process.env.ADMIN_NOTE?.trim() || '';
  if (envNote.length > 0) {
    return timingSafeEqualStrings(submittedNote, envNote);
  }
  const db = await getDb();
  const row = await db.get<{ value: string }>(
    "SELECT value FROM site_settings WHERE key = 'adminCredentialHash'"
  );
  if (!row || !row.value) return false;
  return verifyHashedSecret(submittedNote, row.value);
}

export interface AuthenticatedRequest extends Request {
  authUser?: SessionTokenPayload;
}

function extractTokenFromRequest(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const match = cookieHeader
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith('lsd_session='));
    if (match) {
      return decodeURIComponent(match.slice('lsd_session='.length));
    }
  }
  return null;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractTokenFromRequest(req);
  if (!token) {
    res.status(401).json({ error: 'Vui lòng đăng nhập để tiếp tục.' });
    return;
  }
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ.' });
    return;
  }
  req.authUser = payload;
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractTokenFromRequest(req);
  if (!token) {
    res.status(401).json({ error: 'Yêu cầu xác thực quản trị viên.' });
    return;
  }
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Phiên quản trị không hợp lệ hoặc đã hết hạn.' });
    return;
  }
  if (payload.role !== 'admin') {
    res.status(403).json({ error: 'Bạn không có quyền thực hiện thao tác quản trị.' });
    return;
  }

  // If authenticated via cookie without Bearer header, verify same-origin or custom X-Requested-With header on mutations
  if (!req.headers.authorization && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const xrw = req.headers['x-requested-with'];
    const origin = req.headers.origin;
    const host = (req.headers['x-forwarded-host'] || req.headers.host || '') as string;
    const originMatches =
      typeof origin === 'string' &&
      host.length > 0 &&
      (origin.endsWith(`://${host}`) || origin.startsWith(`http://${host}`) || origin.startsWith(`https://${host}`));
    if (!xrw && !originMatches) {
      res.status(403).json({ error: 'Yêu cầu không hợp lệ về nguồn gốc.' });
      return;
    }
  }

  req.authUser = payload;
  next();
}
