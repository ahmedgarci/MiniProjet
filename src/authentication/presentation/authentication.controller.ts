
import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';

import { AuthenticationService } from '../services/authentication.service.js';
import { RegisterDto } from '../requests/register-dto.js';
import { LoginDto } from '../requests/login-dto.js';
import { Public } from '../decorators/PublicDecorator.js';

@Controller('authentication')
export class AuthenticationController {
  constructor(
    private readonly authenticationService: AuthenticationService,
  ) {}

  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authenticationService.register(dto);
  }
  @Public()
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authenticationService.login(dto);
  }
}
