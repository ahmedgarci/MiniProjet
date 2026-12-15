import { AlertStatus } from "../enums/alert-status.js";
import { Severity } from "../enums/metric-severity.enum.js";


export class AlertTriggeredEvent {
  constructor(
    public readonly alertId: string,
    public readonly message: string,
    public readonly severity: Severity,
    public readonly status: AlertStatus,
  ) {}
}