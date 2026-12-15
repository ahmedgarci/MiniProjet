import {
  IsEnum,
  IsNumber,
  IsUUID,
  Min,
} from 'class-validator';

import { MetricType } from '../enums/metric-type.enum.js';
import { Operator } from '../enums/operator.enum.js';
import { Severity } from '../enums/metric-severity.enum.js';

export class CreateAlertRuleDto {
  @IsEnum(MetricType)
  metricType: MetricType;

  @IsNumber()
  @Min(0)
  threshold: number;

  @IsEnum(Operator)
  operator: Operator;

  @IsEnum(Severity)
  severity: Severity;

  @IsUUID()
  serverId: string;
}