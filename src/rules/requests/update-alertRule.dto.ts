import {
  IsEnum,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';

import { MetricType } from '../enums/metric-type.enum.js';
import { Operator } from '../enums/operator.enum.js';
import { Severity } from '../enums/metric-severity.enum.js';

export class UpdateAlertRuleDto {
  @IsOptional()
  @IsEnum(MetricType)
  metricType?: MetricType;

  @IsOptional()
  @IsNumber()
  @Min(0)
  threshold?: number;

  @IsOptional()
  @IsEnum(Operator)
  operator?: Operator;

  @IsOptional()
  @IsEnum(Severity)
  severity?: Severity;
}