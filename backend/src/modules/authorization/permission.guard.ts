import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Reflector } from '@nestjs/core';
import { Repository } from 'typeorm';

import { IUserRequest } from '../users/Interface/IUserRequest';

import { PERMISSOES_KEY } from './decorators/permissoes.decorator';
import { UsuarioEntity } from 'src/database/entities/usuario.entity';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,

    @InjectRepository(UsuarioEntity)
    private readonly usuarioRepository: Repository<UsuarioEntity>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permissoesNecessarias = this.reflector.getAllAndOverride<string[]>(
      PERMISSOES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Se o endpoint não exigir permissões específicas, permite continuar.
    if (!permissoesNecessarias || permissoesNecessarias.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<IUserRequest>();

    if (!request.usuario?.sub) {
      throw new UnauthorizedException('Usuário não autenticado.');
    }

    const usuario = await this.usuarioRepository.findOne({
      where: {
        id: request.usuario.sub,
      },
      relations: ['roles', 'roles.permissions'],
    });

    if (!usuario) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    const permissoesDoUsuario = new Set(
      (usuario.roles || []).flatMap((role) =>
        (role.permissions || []).map((permission) => permission.codigo),
      ),
    );

    const possuiTodasAsPermissoes = permissoesNecessarias.every((permissao) =>
      permissoesDoUsuario.has(permissao),
    );

    if (!possuiTodasAsPermissoes) {
      throw new ForbiddenException(
        'Você não possui permissão para executar esta operação.',
      );
    }

    return true;
  }
}
