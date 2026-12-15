// authentication/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { Role } from './roles.js';

export const Roles = (role: Role) => SetMetadata('role', role);