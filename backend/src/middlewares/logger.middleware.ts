import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(request: Request, response: Response, next: NextFunction) {
    console.log(`[${new Date().toISOString()}] ${request.method} ${request.url}`);
    console.log('Body:', request.body);

    response.on('finish', () => {
      console.log(`[Response] Status: ${response.statusCode}`);
    });

    next();
  }
}