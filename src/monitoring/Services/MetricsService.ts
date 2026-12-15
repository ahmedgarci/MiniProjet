// monitoring/services/metrics.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Interval } from '@nestjs/schedule';
import { LessThan, MoreThanOrEqual, Repository } from 'typeorm';
import { Server } from '../../servers/entities/server.js';
import { ServerMetric } from '../Entities/ServerMetric.js';

const GENERATE_EVERY_MS = 5_000;     // "toutes les X secondes"
const RETENTION_MS = 24 * 3_600_000; // on garde 24 h

const clamp = (v: number) => Math.min(100, Math.max(1, v));
const walk = (prev: number, step: number) => clamp(prev + (Math.random() - 0.5) * step);

@Injectable()
export class MetricsService {
  // Dernière valeur par serveur, pour des courbes réalistes (marche aléatoire)
  private last = new Map<string, { cpu: number; ram: number }>();

  constructor(
    @InjectRepository(Server) private readonly servers: Repository<Server>,
    @InjectRepository(ServerMetric) private readonly metrics: Repository<ServerMetric>,
  ) {}

  @Interval(GENERATE_EVERY_MS)
  async generate() {
    const all = await this.servers.find();

    const rows = all
      .filter((s) => ['online', 'running', 'warning'].includes((s.status ?? '').toLowerCase()))
      .map((server) => {
        const prev = this.last.get(server.id) ?? {
          cpu: 20 + Math.random() * 40,
          ram: 30 + Math.random() * 40,
        };
        const next = { cpu: walk(prev.cpu, 12), ram: walk(prev.ram, 6) };
        this.last.set(server.id, next);
        return this.metrics.create({
          server,
          cpu: Math.round(next.cpu * 10) / 10,
          ram: Math.round(next.ram * 10) / 10,
        });
      });

    if (rows.length) await this.metrics.save(rows);
  }

  // Évite que la table grossisse indéfiniment
  @Interval(10 * 60_000)
  async purge() {
    await this.metrics.delete({ createdAt: LessThan(new Date(Date.now() - RETENTION_MS)) });
  }

  async history(serverId: string, minutes = 30) {
    const since = new Date(Date.now() - minutes * 60_000);
    const rows = await this.metrics.find({
      where: { server: { id: serverId }, createdAt: MoreThanOrEqual(since) },
      order: { createdAt: 'ASC' },
      take: 1000,
    });
    return rows.map((r) => ({ t: r.createdAt, cpu: r.cpu, ram: r.ram }));
  }
}