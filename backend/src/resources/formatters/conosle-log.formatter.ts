import { Injectable } from '@nestjs/common';
import { LogEvent } from '../interfaces/log-event.interface';
import { LogLevel } from '../enum/log-level.enum';

@Injectable()
export class ConsoleLogFormatter {
  format(evento: LogEvent): string {
    const cores = {
      [LogLevel.ERROR]: '\x1b[31m',
      [LogLevel.WARN]: '\x1b[33m',
      [LogLevel.LOG]: '\x1b[32m',
      [LogLevel.DEBUG]: '\x1b[36m',
      [LogLevel.VERBOSE]: '\x1b[90m',
      [LogLevel.INFO]: '	\x1b[38;5;45m',
    };

    const reset = '\x1b[0m';
    const cor = cores[evento.level];

    const partes = [
      `[${evento.timestamp}]`,
      `[${evento.level.toUpperCase()}]`,
      `[${evento.context}]`,
      `[${evento.event}]`,
      evento.message,
    ];

    if (evento.metadata) {
      partes.push(`METADATA: ${JSON.stringify(evento.metadata)}`);
    }

    return `${cor}${partes.join(' - ')}${reset}`;
  }
}
