import { Module } from '@nestjs/common';
import { Server } from './entities/server.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServersController } from './presentation/servers.controller.js';
import { ServersService } from './services/servers.service.js';
import { Project } from '../projects/entities/Project.js';

@Module({
    imports: [TypeOrmModule.forFeature([Server,Project])],
    controllers: [ServersController],
    providers: [ServersService],
})
export class ServersModule {}
