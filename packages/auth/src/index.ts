// =============================================================================
// StelaTour ERP - Auth Package
// Handles password hashing, JWT, and permission checks
// =============================================================================

import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';

const SALT_ROUNDS = 10;

// ---------- Password ----------

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ---------- JWT ----------

export interface JwtPayload {
  sub: string;           // userId
  companyId: string;
  username: string;
  roles: string[];
}

export interface TokenResponse {
  token: string;
  refreshToken: string;
  expiresAt: number;
}

export function generateToken(payload: JwtPayload, secret: string, expiresIn = '7d'): TokenResponse {
  const now = Math.floor(Date.now() / 1000);
  const expSeconds = parseDurationToSeconds(expiresIn);
  const expiresAt = now + expSeconds;

  const token = jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
  const refreshToken = jwt.sign(
    { sub: payload.sub, type: 'refresh' },
    secret,
    { expiresIn: '30d' } as jwt.SignOptions
  );

  return { token, refreshToken, expiresAt };
}

export function verifyToken<T = JwtPayload>(token: string, secret: string): T {
  return jwt.verify(token, secret) as T;
}

export function refreshToken(refresh: string, secret: string, payload: JwtPayload, expiresIn = '7d'): TokenResponse {
  try {
    const decoded = jwt.verify(refresh, secret) as any;
    if (decoded.type !== 'refresh' || decoded.sub !== payload.sub) {
      throw new Error('Invalid refresh token');
    }
    return generateToken(payload, secret, expiresIn);
  } catch (err) {
    throw new Error('Invalid or expired refresh token');
  }
}

export function decodeToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.decode(token) as JwtPayload;
    return decoded;
  } catch {
    return null;
  }
}

// ---------- Permissions ----------

export type PermissionAction = 'view' | 'create' | 'edit' | 'delete';

export function checkPermission(
  userPermissions: string[], // format: ["module:action", ...]
  module: string,
  action: PermissionAction | string
): boolean {
  if (!userPermissions || userPermissions.length === 0) return false;
  return userPermissions.includes(`${module}:${action}`);
}

export function checkAnyPermission(
  userPermissions: string[],
  module: string,
  actions: (PermissionAction | string)[]
): boolean {
  return actions.some((action) => checkPermission(userPermissions, module, action));
}

export function filterPermissions(
  userPermissions: string[],
  modules: string[]
): Record<string, PermissionAction[]> {
  const result: Record<string, PermissionAction[]> = {};
  for (const module of modules) {
    const actions: PermissionAction[] = [];
    for (const action of ['view', 'create', 'edit', 'delete'] as PermissionAction[]) {
      if (userPermissions.includes(`${module}:${action}`)) {
        actions.push(action);
      }
    }
    if (actions.length > 0) result[module] = actions;
  }
  return result;
}

// ---------- Helpers ----------

function parseDurationToSeconds(duration: string): number {
  const match = duration.match(/^(\d+)(s|m|h|d)$/);
  if (!match) return 7 * 24 * 60 * 60; // default 7 days
  const value = parseInt(match[1], 10);
  const unit = match[2];
  switch (unit) {
    case 's': return value;
    case 'm': return value * 60;
    case 'h': return value * 60 * 60;
    case 'd': return value * 24 * 60 * 60;
    default: return 7 * 24 * 60 * 60;
  }
}

// ---------- Roles (default definitions) ----------

export const ROLES = {
  ADMINISTRADOR: 'Administrador',
  GERENTE: 'Gerente',
  FINANCEIRO: 'Financeiro',
  VENDEDOR: 'Vendedor',
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];

export function isAdmin(roles: string[]): boolean {
  return roles.includes(ROLES.ADMINISTRADOR);
}

export function isManager(roles: string[]): boolean {
  return roles.includes(ROLES.GERENTE) || roles.includes(ROLES.ADMINISTRADOR);
}

export function isFinance(roles: string[]): boolean {
  return roles.includes(ROLES.FINANCEIRO) || roles.includes(ROLES.ADMINISTRADOR);
}

export function isSeller(roles: string[]): boolean {
  return roles.includes(ROLES.VENDEDOR);
}
