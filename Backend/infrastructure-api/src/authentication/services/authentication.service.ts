import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.js';
import { RegisterDto } from '../requests/register-dto.js';
import { LoginDto } from '../requests/login-dto.js';
import { RolesService } from '../../roles/Services/RolesService.js';

@Injectable()
export class AuthenticationService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly rolesService: RolesService,
    private readonly jwtService: JwtService,
  ) {}

  // REGISTER
  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();

    const existingUser = await this.userRepository.findOneBy({ email });
    if (existingUser) throw new ConflictException('Email already exists');

    const role = await this.rolesService.getDefault(); // VIEWER, throws if missing

    const user = this.userRepository.create({
      email,
      password: await bcrypt.hash(dto.password, 12),
      firstName: dto.firstName,
      lastName: dto.lastName,
      role,
    });
    const saved = await this.userRepository.save(user);

    // Never return the password hash
    return { userId: saved.id, email: saved.email };
  }

  // LOGIN
  async login(dto: LoginDto) {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.email = :email', { email: dto.email.trim().toLowerCase() })
      .getOne();

    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email, role: user.role.name };
    const accessToken = await this.jwtService.signAsync(payload);

    return { access_token: accessToken, userId: user.id, email: user.email };
  }
}