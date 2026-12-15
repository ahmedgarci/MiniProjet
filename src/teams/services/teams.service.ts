import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Team } from '../entities/team.js';
import { TeamMember } from '../entities/teamMembers.js';
import { Project } from '../../projects/entities/Project.js'; // check the file name case
import { User } from '../../authentication/entities/user.js';
import { CreateTeamDto } from '../requests/create-team.request.js';
import { UpdateTeamDto } from '../requests/update-team.request.js';

@Injectable()
export class TeamsService {
  constructor(
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
    @InjectRepository(TeamMember)
    private readonly teamMemberRepository: Repository<TeamMember>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // Same shape everywhere: what the frontend's Team type expects
  private toResponse(team: Team) {
    return {
      id: team.id,
      name: team.name,
      projectId: team.project?.id,
      projectName: team.project?.name,
      createdAt: team.createdAt,
    };
  }

  async create(dto: CreateTeamDto) {
    const project = await this.projectRepository.findOneBy({ id: dto.projectId });
    if (!project) throw new NotFoundException('Project not found');

    const saved = await this.teamRepository.save(
      this.teamRepository.create({ name: dto.name, project }),
    );
    return this.toResponse({ ...saved, project });
  }

  // GET /teams?projectId=...
  async findAll(projectId?: string) {
    const teams = await this.teamRepository.find({
      where: projectId ? { project: { id: projectId } } : {},
      relations: { project: true },
      order: { createdAt: 'DESC' },
    });
    return teams.map((t) => this.toResponse(t));
  }

  async findOne(id: string): Promise<Team> {
    const team = await this.teamRepository.findOne({
      where: { id },
      relations: { project: true, members: { user: true } },
    });
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }

  async update(id: string, dto: UpdateTeamDto) {
    const team = await this.findOne(id);

    if (dto.name !== undefined) team.name = dto.name;

    if (dto.projectId !== undefined) {
      const project = await this.projectRepository.findOneBy({ id: dto.projectId });
      if (!project) throw new NotFoundException('Project not found');
      team.project = project;
    }

    const saved = await this.teamRepository.save(team);
    return this.toResponse(saved);
  }

  async remove(id: string): Promise<void> {
    const team = await this.findOne(id);
    await this.teamRepository.remove(team);
  }

  // ---------------- TEAM MEMBER MANAGEMENT ----------------

  async addMember(teamId: string, userId: string) {
    const team = await this.teamRepository.findOneBy({ id: teamId });
    if (!team) throw new NotFoundException('Team not found');

    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');

    const existing = await this.teamMemberRepository.findOne({
      where: { team: { id: teamId }, user: { id: userId } },
    });
    if (existing) throw new ConflictException('User is already a member of this team');

    await this.teamMemberRepository.save(this.teamMemberRepository.create({ team, user }));

    // Return the user, not the join row
    return { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email };
  }

  // Returns users (id = user id), which is what the frontend expects
  async getMembers(teamId: string) {
    const team = await this.teamRepository.findOneBy({ id: teamId });
    if (!team) throw new NotFoundException('Team not found');

    const rows = await this.teamMemberRepository.find({
      where: { team: { id: teamId } },
      relations: { user: true },
    });

    return rows.map(({ user }) => ({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    }));
  }

  async removeMember(teamId: string, userId: string): Promise<void> {
    const membership = await this.teamMemberRepository.findOne({
      where: { team: { id: teamId }, user: { id: userId } },
    });
    if (!membership) throw new NotFoundException('Membership not found');

    await this.teamMemberRepository.remove(membership);
  }
}