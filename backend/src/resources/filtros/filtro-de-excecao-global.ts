import {
  ArgumentsHost,
  Catch,
  ConsoleLogger,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

@Catch()
export class FiltroDeExcecaoGlobal implements ExceptionFilter {
  constructor(
    private readonly httpAdapterHost: HttpAdapterHost,
    private loggerNativo: ConsoleLogger,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    this.loggerNativo.error(exception);
    console.error(exception);
    const { httpAdapter } = this.httpAdapterHost;
    const context = host.switchToHttp();
    const response = context.getResponse();
    const request = context.getRequest();
    if ('usuario' in request) {
      this.loggerNativo.log(
        `Rota acessada pelo usuario ${request.usuario.sub}.`,
      );
    }
    const path = httpAdapter.getRequestUrl(request);

    if (exception instanceof HttpException) {
      httpAdapter.reply(
        response,
        exception.getResponse(),
        exception.getStatus(),
      );
      return;
    }

    Logger.error(
      exception instanceof Error
        ? exception.stack ?? exception.message
        : String(exception),
      FiltroDeExcecaoGlobal.name,
    );
    httpAdapter.reply(
      response,
      {
        statusCode: 500,
        timestamp: new Date().toISOString(),
        path,
      },
      500,
    );
  }
}
