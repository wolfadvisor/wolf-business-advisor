import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListaUsuarioDTO } from './dto/ListaUsuario.dto';
import { UsuarioEntity } from '../../database/entities/usuario.entity';
import { CustomLogger } from '../../resources/custom.module.service';
import { LogLevel } from '../../resources/enum/log-level.enum';

@Injectable()
export class UsuarioQueryService {
  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly usuarioRepository: Repository<UsuarioEntity>,
    private readonly logger: CustomLogger,
  ) {}

  async findAll(): Promise<ListaUsuarioDTO[]> {
    const usuariosSalvos = await this.usuarioRepository.find();

    const usuariosLista = usuariosSalvos.map(
      (usuario) => new ListaUsuarioDTO(usuario.id, usuario.nome),
    );

    this.logger.registrar(
      LogLevel.LOG,
      'UsuarioQueryService',
      'USUARIO_QUERY_LIST',
      'Listagem de Usuarios',
      {
        total: usuariosLista.length,
      },
    );

    return usuariosLista;
  }

  async findById(id: string) {
    const usuario = await this.usuarioRepository.findOne({ where: { id } });
    if (!usuario) {
      return null;
    }
    return {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
    };
  }

  async findByEmail(email: string) {
    return this.usuarioRepository.findOne({
      where: { email },
    });
  }
}
