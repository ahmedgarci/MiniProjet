import { IsOptional, IsString, IsNotEmpty, IsEnum } from 'class-validator';
import { DeploymentStatus } from '../enums/app-deployment-status.js';

export class UpdateDeploymentDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  version?: string;

  @IsOptional()
  @IsEnum(DeploymentStatus)
  status?: DeploymentStatus;
}