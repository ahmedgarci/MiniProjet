import { Module } from '@nestjs/common';
import { RolesService } from './Services/RolesService.js';
import { RolesController } from './Controllers/RolesController.js';
import { Role } from '../authentication/entities/role.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Role])],
  controllers: [RolesController],
  providers: [RolesService],
  exports: [RolesService],
})
export class RolesModule {}
