// profile/profile.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';



import { User } from '../authentication/entities/user.js';
import { ProfileController } from './Controller/profileController.js';
import { ProfileService } from './Services/ProfileService.js';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [ProfileController],
  providers: [ProfileService],
})
export class ProfileModule {}