// requests/update-team.request.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateTeamDto } from './create-team.request.js';

export class UpdateTeamDto extends PartialType(CreateTeamDto) {}