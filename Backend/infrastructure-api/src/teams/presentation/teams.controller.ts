import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { TeamsService } from '../services/teams.service.js';
import { CreateTeamDto } from '../requests/create-team.request.js';
import { UpdateTeamDto } from '../requests/update-team.request.js';


@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  // Team CRUD

  @Post()
  create(@Body() dto: CreateTeamDto) {
    return this.teamsService.create(dto);
  }

  @Get()
findAll(
  @Query('projectId', new ParseUUIDPipe({ optional: true })) projectId?: string,
) {
  return this.teamsService.findAll(projectId);
}

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.teamsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTeamDto,
  ) {
    return this.teamsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.teamsService.remove(id);
  }

  // Team members

  @Post(':teamId/members/:userId')
  addMember(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.teamsService.addMember(teamId, userId);
  }

  @Get(':teamId/members')
  getMembers(@Param('teamId', ParseUUIDPipe) teamId: string) {
    return this.teamsService.getMembers(teamId);
  }

  @Delete(':teamId/members/:userId')
  removeMember(
    @Param('teamId', ParseUUIDPipe) teamId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.teamsService.removeMember(teamId, userId);
  }
}