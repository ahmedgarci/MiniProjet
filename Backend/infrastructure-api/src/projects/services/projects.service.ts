
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateProjectDto } from '../requests/createProjectDto.js';
import { UpdateProjectDto } from '../requests/updateProjectDto.js';
import { Project } from '../entities/Project.js';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
  ) {}

  // CREATE
  async create(dto: CreateProjectDto) {
    const project = this.projectRepository.create({name: dto.name,description: dto.description});
    return this.projectRepository.save(project);
  }

  // READ ALL
  async findAll() {
    return this.projectRepository.find({relations: {servers: true}});
  }

  // READ ONE
  async findOne(id: string) {
    const project = await this.projectRepository.findOne({
      where: { id },
      relations: {
        servers: true,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  // UPDATE
  async update(id: string, dto: UpdateProjectDto) {
    const project = await this.findOne(id);

    Object.assign(project, dto);

    return this.projectRepository.save(project);
  }

  // DELETE
  async remove(id: string) {
    const project = await this.findOne(id);

    await this.projectRepository.remove(project);

    return {
      message: 'Project deleted successfully',
    };
  }
}
