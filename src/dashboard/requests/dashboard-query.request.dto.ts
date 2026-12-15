// dashboard/requests/dashboard-query.request.ts
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class DashboardQueryDto {
  @IsOptional() @IsUUID()
  projectId?: string;

  @IsOptional() @IsString()
  provider?: string;

  @IsOptional() @IsString()
  status?: string;
}