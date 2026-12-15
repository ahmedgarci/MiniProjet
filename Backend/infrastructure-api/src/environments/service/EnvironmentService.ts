import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Environment } from '../entities/environment.js';
import { Project } from '../../projects/entities/Project.js';
import { CreateEnvironmentDto } from '../requests/create-environment.js';
import { UpdateEnvironmentDto } from '../requests/update-environment.js';



@Injectable()
export class EnvironmentsService {
  constructor(
    @InjectRepository(Environment)
    private readonly environmentRepository: Repository<Environment>,

    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
  ) {}

  // CREATE ENVIRONMENT
  async create(dto: CreateEnvironmentDto): Promise<Environment> {
    const project = await this.projectRepository.findOneBy({
      id: dto.projectId,
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const environment = this.environmentRepository.create({
      name: dto.name,
      type: dto.type,
      description: dto.description,
      project,
    });

    return this.environmentRepository.save(environment);
  }

  // GET ALL ENVIRONMENTS
  async findAll(): Promise<Environment[]> {
    return this.environmentRepository.find({
      relations: {
        project: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // GET ENVIRONMENT BY ID
  async findOne(id: string): Promise<Environment> {
    const environment = await this.environmentRepository.findOne({
      where: { id },
      relations: {
        project: true,
        deployments: true,
      },
    });

    if (!environment) {
      throw new NotFoundException('Environment not found');
    }

    return environment;
  }

  // GET ENVIRONMENTS BY PROJECT
  async findByProject(projectId: string): Promise<Environment[]> {
    const project = await this.projectRepository.findOneBy({
      id: projectId,
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return this.environmentRepository.find({
      where: {
        project: { id: projectId },
      },
      relations: {
        project: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  // UPDATE ENVIRONMENT
  async update(
    id: string,
    dto: UpdateEnvironmentDto,
  ): Promise<Environment> {
    const environment = await this.findOne(id);

    Object.assign(environment, dto);

    return this.environmentRepository.save(environment);
  }

  // DELETE ENVIRONMENT
  async remove(id: string): Promise<void> {
    const environment = await this.findOne(id);

    await this.environmentRepository.remove(environment);
  }
}