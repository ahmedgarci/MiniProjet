import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AlertRule } from '../entities/alertRule.entity.js';
import { Alert } from '../entities/alert.js';
import { Server } from '../../servers/entities/server.js';
import { CreateAlertRuleDto } from '../requests/create-alert.dto.js';
import { UpdateAlertRuleDto } from '../requests/update-alertRule.dto.js';
import { MetricType } from '../enums/metric-type.enum.js';
import { AlertStatus } from '../enums/alert-status.js';
import { Operator } from '../enums/operator.enum.js';
import { AlertTriggeredEvent } from '../responses/alert-event.js';


@Injectable()
export class AlertRulesService {
  constructor(
    @InjectRepository(AlertRule)
    private readonly ruleRepository: Repository<AlertRule>,

    @InjectRepository(Alert)
    private readonly alertRepository: Repository<Alert>,

    @InjectRepository(Server)
    private readonly serverRepository: Repository<Server>,

    private readonly eventEmitter: EventEmitter2,
  ) {}

  // ---------------- ALERT RULE CRUD ----------------

  async create(dto: CreateAlertRuleDto): Promise<AlertRule> {
    const server = await this.serverRepository.findOneBy({
      id: dto.serverId,
    });

    if (!server) {
      throw new NotFoundException('Server not found');
    }

    const rule = this.ruleRepository.create({
      metricType: dto.metricType,
      threshold: dto.threshold,
      operator: dto.operator,
      severity: dto.severity,
      server,
    });

    return this.ruleRepository.save(rule);
  }

  async findAll(): Promise<AlertRule[]> {
    return this.ruleRepository.find({
      relations: {
        server: true,
      },
    });
  }

  async findOne(id: string): Promise<AlertRule> {
    const rule = await this.ruleRepository.findOne({
      where: { id },
      relations: {
        server: true,
      },
    });

    if (!rule) {
      throw new NotFoundException('Alert rule not found');
    }

    return rule;
  }

  async update(
    id: string,
    dto: UpdateAlertRuleDto,
  ): Promise<AlertRule> {
    const rule = await this.findOne(id);

    Object.assign(rule, dto);

    return this.ruleRepository.save(rule);
  }

  async remove(id: string): Promise<void> {
    const rule = await this.findOne(id);

    const alertCount = await this.alertRepository.count({
      where: {
        rule: { id },
      },
    });

    if (alertCount > 0) {
      throw new ConflictException(
        'Cannot delete a rule that has alert history',
      );
    }

    await this.ruleRepository.remove(rule);
  }

  // ---------------- ALERT DETECTION ----------------

  async evaluateMeasurement(
    serverId: string,
    metricType: MetricType,
    value: number,
  ): Promise<void> {
    const rules = await this.ruleRepository.find({
      where: {
        server: { id: serverId },
        metricType,
      },
      relations: {
        server: true,
      },
    });

    for (const rule of rules) {
      const triggered = this.checkThreshold(
        value,
        rule.operator,
        rule.threshold,
      );

      const activeAlert = await this.alertRepository.findOne({
        where: {
          rule: { id: rule.id },
          status: AlertStatus.ACTIVE,
        },
      });

      if (triggered && !activeAlert) {
        await this.createAlert(rule, value);
      }

      if (!triggered && activeAlert) {
        await this.resolveAlert(activeAlert);
      }
    }
  }

  private checkThreshold(
    value: number,
    operator: Operator,
    threshold: number,
  ): boolean {
    switch (operator) {
      case Operator.GREATER_THAN:
        return value > threshold;

      case Operator.LESS_THAN:
        return value < threshold;

      case Operator.GREATER_THAN_OR_EQUAL:
        return value >= threshold;

      case Operator.LESS_THAN_OR_EQUAL:
        return value <= threshold;

      default:
        return false;
    }
  }

  private async createAlert(
    rule: AlertRule,
    value: number,
  ): Promise<void> {
    const alert = this.alertRepository.create({
      rule,
      triggeredValue: value,
      severity: rule.severity,
      status: AlertStatus.ACTIVE,
      message: `${rule.metricType} value is ${value}, threshold is ${rule.threshold}`,
    });

    const savedAlert = await this.alertRepository.save(alert);

    this.eventEmitter.emit(
      'alert.triggered',
      new AlertTriggeredEvent(
        savedAlert.id,
        savedAlert.message,
        savedAlert.severity,
        savedAlert.status,
      ),
    );
  }

 private async resolveAlert(alert: Alert): Promise<Alert> {
  alert.status = AlertStatus.RESOLVED;
  alert.resolvedAt = new Date();

  const savedAlert = await this.alertRepository.save(alert);

  this.eventEmitter.emit(
    'alert.resolved',
    new AlertTriggeredEvent(
      savedAlert.id,
      savedAlert.message,
      savedAlert.severity,
      savedAlert.status,
    ),
  );

  return savedAlert;
}
    
    // ---------------- ALERT CRUD ----------------

async findAllAlerts(): Promise<Alert[]> {
  return this.alertRepository.find({
    relations: {
      rule: {
        server: true,
      },
    },
    order: {
      createdAt: 'DESC',
    },
  });
}

async findOneAlert(id: string): Promise<Alert> {
  const alert = await this.alertRepository.findOne({
    where: { id },
    relations: {
      rule: {
        server: true,
      },
    },
  });

  if (!alert) {
    throw new NotFoundException('Alert not found');
  }

  return alert;
}

async findAlertsByServer(serverId: string): Promise<Alert[]> {
  const server = await this.serverRepository.findOneBy({
    id: serverId,
  });

  if (!server) {
    throw new NotFoundException('Server not found');
  }

  return this.alertRepository.find({
    where: {
      rule: {
        server: { id: serverId },
      },
    },
    relations: {
      rule: {
        server: true,
      },
    },
    order: {
      createdAt: 'DESC',
    },
  });
}

async resolveAlertManually(id: string): Promise<Alert> {
  const alert = await this.findOneAlert(id);

  if (alert.status === AlertStatus.RESOLVED) {
    throw new ConflictException('Alert is already resolved');
  }

  return this.resolveAlert(alert);
}
}