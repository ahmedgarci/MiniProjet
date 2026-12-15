import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ApplicationDeployment } from '../../applications/entities/application-deployment.js';
import { Application } from '../../applications/entities/application.js';
import { Server } from '../../servers/entities/server.js';
import { Environment } from '../../environments/entities/environment.js';
import { CreateApplicationDto } from '../requests/create-application.dto.js';
import { UpdateApplicationDto } from '../requests/update-application.dto.js';
import { CreateDeploymentDto } from '../requests/create-deployment.dto.js';
import { UpdateDeploymentDto } from '../requests/update-deployment.dto.js';


@Injectable()
export class DeploymentsService {
  constructor(
    @InjectRepository(ApplicationDeployment)
    private readonly deploymentRepository: Repository<ApplicationDeployment>,

    @InjectRepository(Application)
    private readonly applicationRepository: Repository<Application>,

    @InjectRepository(Server)
    private readonly serverRepository: Repository<Server>,

    @InjectRepository(Environment)
    private readonly environmentRepository: Repository<Environment>,
  ) {}

  // CREATE DEPLOYMENT
  async create(dto: CreateDeploymentDto): Promise<ApplicationDeployment> {
    const [application, server, environment] = await Promise.all([
      this.applicationRepository.findOne({
        where: { id: dto.applicationId },
        relations: { project: true },
      }),

      this.serverRepository.findOne({
        where: { id: dto.serverId },
        relations: { project: true },
      }),

      this.environmentRepository.findOne({
        where: { id: dto.environmentId },
        relations: { project: true },
      }),
    ]);

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    if (!server) {
      throw new NotFoundException('Server not found');
    }

    if (!environment) {
      throw new NotFoundException('Environment not found');
    }

    // All three resources must belong to the same project.
    const projectId = application.project.id;

    if (
      server.project.id !== projectId ||
      environment.project.id !== projectId
    ) {
      throw new BadRequestException(
        'Application, server and environment must belong to the same project',
      );
    }

    const deployment = this.deploymentRepository.create({
      version: dto.version,
      application,
      server,
      environment,
    });

    return this.deploymentRepository.save(deployment);
  }

  // GET ALL DEPLOYMENTS
  async findAll(): Promise<ApplicationDeployment[]> {
    return this.deploymentRepository.find({
      relations: {
        application: true,
        server: true,
        environment: true,
      },
      order: {
        deployedAt: 'DESC',
      },
    });
  }

  // GET ONE DEPLOYMENT
  async findOne(id: string): Promise<ApplicationDeployment> {
    const deployment = await this.deploymentRepository.findOne({
      where: { id },
      relations: {
        application: true,
        server: true,
        environment: true,
      },
    });

    if (!deployment) {
      throw new NotFoundException('Deployment not found');
    }

    return deployment;
  }

  // GET DEPLOYMENTS FOR AN APPLICATION
  async findByApplication(
    applicationId: string,
  ): Promise<ApplicationDeployment[]> {
    const application = await this.applicationRepository.findOneBy({
      id: applicationId,
    });

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    return this.deploymentRepository.find({
      where: {
        application: { id: applicationId },
      },
      relations: {
        application: true,
        server: true,
        environment: true,
      },
      order: {
        deployedAt: 'DESC',
      },
    });
  }

  // UPDATE DEPLOYMENT VERSION / STATUS
  async update(
    id: string,
    dto: UpdateDeploymentDto,
  ): Promise<ApplicationDeployment> {
    const deployment = await this.findOne(id);

    Object.assign(deployment, dto);

    return this.deploymentRepository.save(deployment);
  }

  // DELETE DEPLOYMENT
  async remove(id: string): Promise<void> {
    const deployment = await this.findOne(id);

    await this.deploymentRepository.remove(deployment);
  }
}