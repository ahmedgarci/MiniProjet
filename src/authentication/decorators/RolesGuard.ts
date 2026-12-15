// authentication/guards/roles.guard.ts
import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { LEVELS, Role } from './roles.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext) {
    const needed = this.reflector.getAllAndOverride<Role>('role', [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!needed) return true;

    const user = ctx.switchToHttp().getRequest().user;
    if (user && LEVELS.indexOf(user.role) >= LEVELS.indexOf(needed)) return true;

    throw new ForbiddenException();
  }
}