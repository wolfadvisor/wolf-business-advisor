import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CriaUsuarioDTO } from './dto/CriaUsuario.dto';
import { AtualizaUsuarioDTO } from './dto/AtualizaUsuario.dto';
import { UsuarioEntity } from '../../database/entities/usuario.entity';
import { CustomLogger } from '../../resources/custom.module.service';
import { LogLevel } from '../../resources/enum/log-level.enum';
import { RoleService } from '../authorization/role.service';
import { UsuarioQueryService } from './usuario.query.service';
import { UsuarioCommandService } from './usuario.command.service';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly usuarioRepository: Repository<UsuarioEntity>,
    private readonly logger: CustomLogger,
    private readonly roleService: RoleService,
    private readonly usuarioQueryService: UsuarioQueryService,
    private readonly usuarioCommandService: UsuarioCommandService,
  ) {}

  async criaUsuario(dadosDoUsuario: CriaUsuarioDTO) {
    return await this.usuarioCommandService.create(dadosDoUsuario);
  }

  async listUsuarios(): Promise<any[]> {
    return await this.usuarioQueryService.findAll();
  }

  async buscaPorEmail(email: string) {
    return await this.usuarioQueryService.findByEmail(email);
  }

  async atualizaUsuario(id: string, novosDados: AtualizaUsuarioDTO) {
    return await this.usuarioCommandService.update(id, novosDados);
  }

  async deletaUsuario(id: string) {
    return await this.usuarioCommandService.delete(id);
  }
}
