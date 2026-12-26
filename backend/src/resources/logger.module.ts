import { Module } from '@nestjs/common';
import { JsonLogFormatter } from './formatters/json-formatter';
import { LogFileService } from './services/log-file.service';
import { CustomLogger } from './custom.module.service';
import { ConsoleLogFormatter } from './formatters/conosle-log.formatter';

@Module({
  providers: [
    CustomLogger,
    ConsoleLogFormatter,
    JsonLogFormatter,
    LogFileService,
  ],
  exports: [CustomLogger],
})
export class LoggerModule {}
