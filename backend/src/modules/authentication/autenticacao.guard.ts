import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { IUsuarioPayload } from '../users/Interface/IUsuarioPayload';
import { IUserRequest } from '../users/Interface/IUserRequest';

@Injectable()
export class AutenticacaoGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<IUserRequest>();

    const token = this.extractHeadersToken(request);
    if (!token) {
      throw new UnauthorizedException('Erro de Autenticação.');
    }
    try {
      const payload: IUsuarioPayload = await this.jwtService.verifyAsync(token);
      request.usuario = payload;
    } catch (error) {
      console.error(error);
      throw new UnauthorizedException('Token Invalido.');
    }
    console.log('token aceito.');
    return true;
  }
  private extractHeadersToken(request: Request): string | undefined {
    const authorization = request.headers.authorization;

    if (!authorization) {
      return undefined;
    }

    const [tipo, token] = authorization.trim().split(/\s+/);

    if (tipo !== 'Bearer' || !token) {
      return undefined;
    }

    return token;
  }
}
