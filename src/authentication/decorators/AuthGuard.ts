// authentication/guards/auth.guard.ts
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwt: JwtService, private reflector: Reflector) {}

  async canActivate(ctx: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride('isPublic', [ctx.getHandler(), ctx.getClass()]);
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest();
    const bearer = req.headers.authorization?.replace('Bearer ', '');
    const token = bearer || req.cookies?.access_token;

    try {
      req.user = await this.jwt.verifyAsync(token); // { sub, email, role }
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}