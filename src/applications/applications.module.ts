import { Module } from "@nestjs/common";
import { ApplicationsService } from "./services/application.service.js";
import { DeploymentsService } from "./services/deployment-service.js";
import { Project } from "../projects/entities/Project.js";
import { Application } from "./entities/application.js";
import { Environment } from "../environments/entities/environment.js";
import { ApplicationDeployment } from "./entities/application-deployment.js";
import { Server } from "../servers/entities/server.js";
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeploymentsController } from "./presentation/deploymentPresentation.js";
import { ApplicationsController } from "./presentation/applicationsPresentation.js";

@Module({
  imports: [
    TypeOrmModule.forFeature([Application, Project,ApplicationDeployment,Server,Environment]),
  ],
  providers: [ApplicationsService,DeploymentsService],
  exports: [ApplicationsService],
  controllers: [ApplicationsController,DeploymentsController],
})
export class ApplicationsModule {}