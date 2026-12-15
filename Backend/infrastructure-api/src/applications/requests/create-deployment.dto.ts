import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateDeploymentDto {
  @IsUUID()
  applicationId: string;

  @IsUUID()
  serverId: string;

  @IsUUID()
  environmentId: string;

  @IsString()
  @IsNotEmpty()
  version: string;
}