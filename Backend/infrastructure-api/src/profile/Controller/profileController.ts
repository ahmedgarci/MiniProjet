// authentication/presentation/profile.controller.ts
import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Req } from '@nestjs/common';
import { ProfileService } from '../Services/ProfileService.js';
import { UpdateProfileDto } from '../requests/update-profile.js';
import { ChangePasswordDto } from '../requests/update-password-request.js';


type AuthRequest = { user: { sub: string; email: string; role: string } };

// No @Roles: any logged-in user (Viewer and above) can manage their own profile
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  // GET /profile
  @Get()
  get(@Req() req: AuthRequest) {
    return this.profileService.get(req.user.sub);
  }

  // PATCH /profile  { firstName?, lastName? }
  @Patch()
  update(@Req() req: AuthRequest, @Body() dto: UpdateProfileDto) {
    return this.profileService.update(req.user.sub, dto);
  }

  // PATCH /profile/password  { currentPassword, newPassword }
  @Patch('password')
  @HttpCode(HttpStatus.NO_CONTENT)
  changePassword(@Req() req: AuthRequest, @Body() dto: ChangePasswordDto) {
    return this.profileService.changePassword(req.user.sub, dto);
  }
}