// users/requests/update-user-role.request.ts
import { IsUUID } from 'class-validator';

export class UpdateUserRoleDto {
  @IsUUID()
  roleId: string;
}