import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Application } from '../entities/application.js';
import { Project } from '../../projects/entities/Project.js';
import { CreateApplicationDto } from '../requests/create-application.dto.js';
import { UpdateApplicationDto } from '../requests/update-application.dto.js';


@Injectable()
export class ApplicationsService {
  constructor(
    @InjectRepository(Application)
    private readonly applicationRepository: Repository<Application>,

    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
  ) {}

  // CREATE APPLICATION
  async create(dto: CreateApplicationDto): Promise<Application> {
    const project = await this.projectRepository.findOneBy({
      id: dto.projectId,
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const application = this.applicationRepository.create({
      name: dto.name,
      description: dto.description,
      project,
    });

    return this.applicationRepository.save(application);
  }

  // GET ALL APPLICATIONS
  async findAll(): Promise<Application[]> {
    return this.applicationRepository.find({
      relations: {
        project: true,
      },
    });
  }

  // GET ONE APPLICATION
  async findOne(id: string): Promise<Application> {
    const application = await this.applicationRepository.findOne({
      where: { id },
      relations: {
        project: true,
        deployments: true,
      },
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    return application;
  }

  // UPDATE APPLICATION
  async update(
    id: string,
    dto: UpdateApplicationDto,
  ): Promise<Application> {
    const application = await this.findOne(id);

    Object.assign(application, dto);

    return this.applicationRepository.save(application);
  }

  // DELETE APPLICATION
  async remove(id: string): Promise<void> {
    const application = await this.findOne(id);

    await this.applicationRepository.remove(application);
  }
}