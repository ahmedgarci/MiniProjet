// dashboard/services/dashboard.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Server } from '../../servers/entities/server.js';
import { Team } from '../../teams/entities/team.js';
import { User } from '../../authentication/entities/user.js';
import { Project } from '../../projects/entities/Project.js';
import { DashboardQueryDto } from '../requests/dashboard-query.request.dto.js';

type Row = { label: string; value: number };

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Server) private readonly servers: Repository<Server>,
    @InjectRepository(Project) private readonly projects: Repository<Project>,
    @InjectRepository(Team) private readonly teams: Repository<Team>,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  // Applies the filters to any server query
  private filtered(q: DashboardQueryDto): SelectQueryBuilder<Server> {
    const qb = this.servers.createQueryBuilder('s').leftJoin('s.project', 'p');
    if (q.projectId) qb.andWhere('p.id = :projectId', { projectId: q.projectId });
    if (q.provider) qb.andWhere('s.provider = :provider', { provider: q.provider });
    if (q.status) qb.andWhere('LOWER(s.status) = :status', { status: q.status.toLowerCase() });
    return qb;
  }

  private async groupBy(q: DashboardQueryDto, column: string, limit?: number): Promise<Row[]> {
    const qb = this.filtered(q)
      .select(column, 'label')
      .addSelect('COUNT(*)', 'value')
      .groupBy(column)
      .orderBy('value', 'DESC');
    if (limit) qb.limit(limit);
    const rows = await qb.getRawMany<{ label: string; value: string }>();
    return rows.map((r) => ({ label: r.label ?? 'Unknown', value: Number(r.value) }));
  }

  async summary(q: DashboardQueryDto, canSeeUsers: boolean) {
    const totalsRaw = await this.filtered(q)
      .select('COUNT(*)', 'servers')
      .addSelect('COALESCE(SUM(s.cpu), 0)', 'cpu')
      .addSelect('COALESCE(SUM(s.ram), 0)', 'ram')
      .addSelect('COALESCE(SUM(s.storage), 0)', 'storage')
      .getRawOne();

    const [byStatus, byProvider, byRegion, byProject, largest, attention, providers] =
      await Promise.all([
        this.groupBy(q, 'LOWER(s.status)'),
        this.groupBy(q, 's.provider'),
        this.groupBy(q, 's.region', 6),
        this.groupBy(q, 'p.name', 6),
        this.filtered(q).orderBy('s.cpu', 'DESC').take(4).getMany(),
        this.filtered(q)
          .andWhere("LOWER(s.status) NOT IN ('online', 'running')")
          .take(5)
          .getMany(),
        this.servers
          .createQueryBuilder('s')
          .select('DISTINCT s.provider', 'provider')
          .orderBy('s.provider')
          .getRawMany<{ provider: string }>(),
      ]);

    const teamQb = this.teams.createQueryBuilder('t').leftJoin('t.project', 'p');
    if (q.projectId) teamQb.where('p.id = :projectId', { projectId: q.projectId });

    return {
      totals: {
        servers: Number(totalsRaw.servers),
        cpu: Number(totalsRaw.cpu),
        ram: Number(totalsRaw.ram),
        storage: Number(totalsRaw.storage),
        projects: q.projectId ? 1 : await this.projects.count(),
        teams: await teamQb.getCount(),
        users: canSeeUsers ? await this.users.count() : null,
      },
      byStatus,
      byProvider,
      byRegion,
      byProject,
      byRole: canSeeUsers
        ? (await this.users
            .createQueryBuilder('u')
            .leftJoin('u.role', 'r')
            .select('r.name', 'label')
            .addSelect('COUNT(*)', 'value')
            .groupBy('r.name')
            .getRawMany<{ label: string; value: string }>()
          ).map((r) => ({ label: r.label, value: Number(r.value) }))
        : null,
      largest,
      attention,
      providers: providers.map((p) => p.provider),
    };
  }
}