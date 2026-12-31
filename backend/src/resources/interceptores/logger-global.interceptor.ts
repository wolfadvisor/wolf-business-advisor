import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';

import { Observable, tap, catchError, throwError } from 'rxjs';
import { Request, Response } from 'express';
import { CustomLogger } from '../custom.module.service';
import { IUserRequest } from 'src/modules/users/Interface/IUserRequest';
import { LogLevel } from '../enum/log-level.enum';

@Injectable()
export class LoggerGlobalInterceptor implements NestInterceptor {
  constructor(private readonly logger: CustomLogger) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const contextHttp = context.switchToHttp();

    const request = contextHttp.getRequest<Request & IUserRequest>();
    const response = contextHttp.getResponse<Response>();

    const instanteInicio = Date.now();

    const { method, path } = request;

    const usuarioId = request.usuario?.sub;

    return next.handle().pipe(
      tap(() => {
        const tempoExecucao = Date.now() - instanteInicio;

        void this.logger.registrar(
          LogLevel.LOG,
          'HttpInterceptor',
          'HTTP_REQUEST_SUCCESS',
          'Requisição HTTP processada com sucesso.',
          {
            method,
            path,
            statusCode: response.statusCode,
            tempoExecucaoMs: tempoExecucao,
            usuarioId,
          },
        );
      }),

      catchError((erro: unknown) => {
        const tempoExecucao = Date.now() - instanteInicio;

        const statusCode =
          erro instanceof HttpException ? erro.getStatus() : 500;

        void this.logger.registrar(
          LogLevel.ERROR,
          'HttpInterceptor',
          'HTTP_REQUEST_ERROR',
          'Erro durante o processamento da requisição HTTP.',
          {
            method,
            path,
            statusCode,
            tempoExecucaoMs: tempoExecucao,
            usuarioId,
            erro: erro instanceof Error ? erro.message : 'Erro desconhecido.',
          },
          erro instanceof Error ? erro.stack : undefined,
        );

        return throwError(() => erro);
      }),
    );
  }
}
