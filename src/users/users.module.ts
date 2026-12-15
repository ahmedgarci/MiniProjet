import { Module } from '@nestjs/common';
import { UsersController } from './presentation/UserController.js';
import { UsersManagService } from './services/UsersService.js';
import { User } from '../authentication/entities/user.js';
import { Role } from '../authentication/entities/role.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role])],
  controllers: [UsersController],
  providers: [UsersManagService],
  exports: [UsersManagService],
})
export class UsersModule {}
