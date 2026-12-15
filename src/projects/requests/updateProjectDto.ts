
import { PartialType } from '@nestjs/mapped-types';
import { CreateProjectDto } from './createProjectDto.js';

export class UpdateProjectDto extends PartialType(CreateProjectDto) {}
