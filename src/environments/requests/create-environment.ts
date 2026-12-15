import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

import { EnvironmentType } from '../enums/environment-type.enum.js';

export class CreateEnvironmentDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(EnvironmentType)
  type: EnvironmentType;

  @IsOptional()
  @IsString()
  description?: string;

  @IsUUID()
  projectId: string;
}