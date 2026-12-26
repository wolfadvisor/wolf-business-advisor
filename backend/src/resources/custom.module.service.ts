import { Injectable } from '@nestjs/common';
import { LogEvent } from './interfaces/log-event.interface';
import { LogFileService } from './services/log-file.service';
import { ConsoleLogFormatter } from './formatters/conosle-log.formatter';
import { JsonLogFormatter } from './formatters/json-formatter';
import { LogLevel } from './enum/log-level.enum';

@Injectable()
export class CustomLogger {
  constructor(
    private readonly consoleFormatter: ConsoleLogFormatter,
    private readonly jsonFormatter: JsonLogFormatter,
    private readonly logFileService: LogFileService,
  ) {}

  async registrar(
    level: LogLevel,
    context: string,
    event: string,
    message: string,
    metadata?: Record<string, unknown>,
    trace?: string,
  ): Promise<void> {
    const logEvent: LogEvent = {
      timestamp: new Date().toISOString(),
      level,
      context,
      event,
      message,
      metadata,
      trace,
    };
    const mensagemConsole = this.consoleFormatter.format(logEvent);
    console.log(mensagemConsole);
    const mensagemJson = this.consoleFormatter.format(logEvent);
    await this.logFileService.gravar(
      this.selecionarArquivo(level),
      mensagemJson,
    );
  }

  private selecionarArquivo(level: LogLevel): string {
    if (level === LogLevel.ERROR) {
      return 'errors.log';
    }

    return 'application.log';
  }
}
