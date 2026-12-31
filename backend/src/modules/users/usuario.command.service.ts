import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsuarioEntity } from '../../database/entities/usuario.entity';
import { CriaUsuarioDTO } from './dto/CriaUsuario.dto';
import { AtualizaUsuarioDTO } from './dto/AtualizaUsuario.dto';
import { CustomLogger } from '../../resources/custom.module.service';
import { LogLevel } from '../../resources/enum/log-level.enum';
import { RoleService } from '../authorization/role.service';

@Injectable()
export class UsuarioCommandService {
  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly usuarioRepository: Repository<UsuarioEntity>,
    private readonly logger: CustomLogger,
    private readonly roleService: RoleService,
  ) {}

  async create(dadosDoUsuario: CriaUsuarioDTO) {
    const userRole = await this.roleService.buscarPorNome('CLIENT');
    if (!userRole) {
      throw new InternalServerErrorException(
        'O role "CLIENT" não esta cadastrado no sistema.',
      );
    }
    const usuarioEntity = new UsuarioEntity();

    usuarioEntity.email = dadosDoUsuario.email;
    usuarioEntity.nome = dadosDoUsuario.nome;
    usuarioEntity.senha = dadosDoUsuario.senha;
    usuarioEntity.roles = [userRole];

    const created = await this.usuarioRepository.save(usuarioEntity);

    this.logger.registrar(
      LogLevel.LOG,
      'UsuarioCommandService',
      'USUARIO_CREATE',
      'Usuario criado com sucesso.',
      {
        id: created.id,
        nome: created.nome,
      },
    );

    return {
      id: created.id,
      nome: created.nome,
      messagem: 'usuário criado com sucesso',
    };
  }

  async update(id: string, novosDados: AtualizaUsuarioDTO) {
    const usuario = await this.usuarioRepository.findOne({ where: { id } });
    if (!usuario) {
      throw new NotFoundException('O Usuario não foi encontrado.');
    }

    // Remove senha da atualização se estiver vazia
    if (novosDados.senha === undefined || novosDados.senha === '') {
      delete novosDados.senha;
    }

    Object.assign(usuario, novosDados);
    const updated = await this.usuarioRepository.save(usuario);

    this.logger.registrar(
      LogLevel.LOG,
      'UsuarioCommandService',
      'USUARIO_UPDATE',
      'Usuario atualizado com sucesso.',
      {
        id: updated.id,
        nome: updated.nome,
      },
    );

    return {
      id: updated.id,
      nome: updated.nome,
      mensagem: 'usuário atualizado com sucesso',
    };
  }

  async delete(id: string) {
    const usuario = await this.usuarioRepository.findOne({ where: { id } });
    if (!usuario) {
      throw new NotFoundException('Usuario não encontrado.');
    }
    await this.usuarioRepository.remove(usuario);

    this.logger.registrar(
      LogLevel.LOG,
      'UsuarioCommandService',
      'USUARIO_DELETE',
      'Usuario removido com sucesso.',
      {
        id,
      },
    );

    return {
      id,
      messagem: 'usuário removido com sucesso',
    };
  }
}
