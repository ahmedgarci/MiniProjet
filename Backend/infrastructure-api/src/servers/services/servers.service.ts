import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';


import  type { UpdateServerDto } from '../requests/updateServerDto.js';
import { Server } from '../entities/server.js';
import { Project } from '../../projects/entities/Project.js';
import { CreateServerDto } from '../requests/createServerDto.js';

@Injectable()
export class ServersService {
  constructor(
    @InjectRepository(Server)
    private readonly serverRepository: Repository<Server>,

    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
  ) {}

  async create(dto: CreateServerDto) {
    const project = await this.projectRepository.findOneBy({id: dto.projectId});
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const server = this.serverRepository.create({
      name: dto.name,
      provider: dto.provider,
      region: dto.region,
      cpu: dto.cpu,
      ram: dto.ram,
      storage: dto.storage,
      ipAddress: dto.ipAddress,
      status: dto.status ?? 'STOPPED',
      project,
    });

    return this.serverRepository.save(server);
  }

  async findAll() {
    return this.serverRepository.find({relations: {project: true}});
  }

  async findOne(id: string) {
    const server = await this.serverRepository.findOne({where: { id },relations: {project: true,}});

    if (!server) {
      throw new NotFoundException('Server not found');
    }

    return server;
  }

  async update(id: string, dto: UpdateServerDto) {
    const server = await this.findOne(id);

    if (dto.projectId) {
      const project = await this.projectRepository.findOneBy({id: dto.projectId});

      if (!project) {
        throw new NotFoundException('Project not found');
      }

      server.project = project;
    }

    Object.assign(server, dto);

    return this.serverRepository.save(server);
  }


  async remove(id: string) {
    const server = await this.findOne(id);

    await this.serverRepository.remove(server);

    return { message: 'Server deleted successfully' };
  }
}