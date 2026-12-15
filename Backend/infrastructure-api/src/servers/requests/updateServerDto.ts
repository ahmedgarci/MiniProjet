import { PartialType } from '@nestjs/mapped-types';
import { CreateServerDto  } from './createServerDto.js';

export class UpdateServerDto extends PartialType(CreateServerDto) {}