import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ProjectsModule } from './projects/projects.module.js';
import { ServersModule } from './servers/servers.module.js';
import { ApplicationsModule } from './applications/applications.module.js';
import { MonitoringModule } from './monitoring/monitoring.module.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthenticationModule } from './authentication/authentication.module.js';
import { EnvironmentsModule } from './environments/environments.module.js';
import { TeamsModule } from './teams/teams.module.js';
import { RulesModule } from './rules/rules.module.js';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { UsersModule } from './users/users.module.js';
import { RolesModule } from './roles/roles.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { ProfileModule } from './profile/profile.module.js';

@Module({
  imports: [
      EventEmitterModule.forRoot(),
    ConfigModule.forRoot({
            isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: true,
     })}),
    ProjectsModule, ServersModule, ApplicationsModule, MonitoringModule, AuthenticationModule, EnvironmentsModule, TeamsModule, RulesModule, UsersModule, RolesModule, DashboardModule, ProfileModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
