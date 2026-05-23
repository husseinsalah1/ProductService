import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { AuthenticatedUser } from '@/shared/types/request-with-user';

type JwtPayload = {
  sub: string;
  supplierId?: string;
  supplier_id?: string;
  permissions?: string[];
  permission?: string[] | string;
  role?: {
    permissions?: Array<{ key: string } | string>;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

function readSupplierId(payload: JwtPayload): string | undefined {
  const raw = payload.supplierId ?? payload.supplier_id;
  if (raw === undefined || raw === null) return undefined;
  const s = String(raw).trim();
  return s.length > 0 ? s : undefined;
}

function toPermissionGrants(payload: JwtPayload): { key: string }[] {
  if (Array.isArray(payload.permission) && payload.permission.length > 0) {
    return payload.permission
      .filter((p): p is string => typeof p === 'string')
      .map((key) => ({ key }));
  }
  if (typeof payload.permission === 'string' && payload.permission.trim().length > 0) {
    return [{ key: payload.permission.trim() }];
  }
  if (Array.isArray(payload.permissions) && payload.permissions.length > 0) {
    return payload.permissions
      .filter((p): p is string => typeof p === 'string')
      .map((key) => ({ key }));
  }
  const nested = payload.role?.permissions;
  if (!Array.isArray(nested) || nested.length === 0) return [];
  return nested.map((p) =>
    typeof p === 'string' ? { key: p } : { key: p.key },
  );
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  validate(payload: JwtPayload): AuthenticatedUser {
    const grants = toPermissionGrants(payload);
    const roleFromToken =
      payload.role && typeof payload.role === 'object' ? payload.role : {};
    const fallback = Array.isArray(roleFromToken.permissions)
      ? roleFromToken.permissions.map((p) =>
          typeof p === 'string' ? { key: p } : { key: p.key },
        )
      : [];
    return {
      userId: payload.sub,
      sub: payload.sub,
      supplierId: readSupplierId(payload),
      role: {
        ...roleFromToken,
        permissions: grants.length > 0 ? grants : fallback,
      },
    };
  }
}
