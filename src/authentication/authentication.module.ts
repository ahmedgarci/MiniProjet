// authentication/authentication.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { RolesModule } from '../roles/roles.module.js';
import { User } from './entities/user.js';
import { AuthenticationService } from './services/authentication.service.js';
import { AuthenticationController } from './presentation/authentication.controller.js';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './decorators/AuthGuard.js';
import { RolesGuard } from './decorators/RolesGuard.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    RolesModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'development-secret-change-me',
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [AuthenticationController],
  providers: [
    AuthenticationService,
    { provide: APP_GUARD, useClass: AuthGuard },  
    { provide: APP_GUARD, useClass: RolesGuard }, 
  ],
})
export class AuthenticationModule {}