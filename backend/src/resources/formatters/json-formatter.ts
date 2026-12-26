import { Injectable } from '@nestjs/common';
import { LogEvent } from '../interfaces/log-event.interface';

@Injectable()
export class JsonLogFormatter {
  format(evento: LogEvent): string {
    return JSON.stringify(evento);
  }
}
