import { Request } from 'express';

export type PermissionGrant = { key: string };

export type RolePayload = {
  permissions?: PermissionGrant[];
  [key: string]: unknown;
};

export type AuthenticatedUser = {
  /** Normalized subject/user id */
  userId: string;
  /** Backward-compatible alias for old code */
  sub?: string;
  /** Supplier identity from token if present */
  supplierId?: string;
  role: RolePayload;
  [key: string]: unknown;
};

export type RequestWithUser = Request & { user?: AuthenticatedUser };