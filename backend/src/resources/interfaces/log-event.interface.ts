import { LogLevel } from '../enum/log-level.enum';

export interface LogEvent {
  timestamp: string;
  level: LogLevel;
  context: string;
  event: string;
  message: string;
  metadata?: Record<string, unknown>;
  trace?: string;
}
