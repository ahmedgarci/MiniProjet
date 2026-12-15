// authentication/services/profile.service.ts
import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../authentication/entities/user.js';
import { UpdateProfileDto } from '../requests/update-profile.js';
import { ChangePasswordDto } from '../requests/update-password-request.js';


@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  private async findUser(id: string) {
    const user = await this.userRepository.findOne({ where: { id }, relations: { role: true } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  // Never returns the password hash
  private toResponse(user: User) {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role.name,
      createdAt: user.createdAt,
    };
  }

  async get(userId: string) {
    return this.toResponse(await this.findUser(userId));
  }

  async update(userId: string, dto: UpdateProfileDto) {
    const user = await this.findUser(userId);

    if (dto.firstName !== undefined) user.firstName = dto.firstName.trim();
    if (dto.lastName !== undefined) user.lastName = dto.lastName.trim();

    return this.toResponse(await this.userRepository.save(user));
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<void> {
    // password has select: false, so it must be requested explicitly
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.id = :id', { id: userId })
      .getOne();
    if (!user) throw new NotFoundException('User not found');

    const matches = await bcrypt.compare(dto.currentPassword, user.password);
    if (!matches) throw new UnauthorizedException('Current password is incorrect');

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException('The new password must be different');
    }

    user.password = await bcrypt.hash(dto.newPassword, 12);
    await this.userRepository.save(user);
  }
}