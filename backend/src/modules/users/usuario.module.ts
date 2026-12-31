import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UsuarioController } from './usuario.controller';
import { EmailEhUnicoValidator } from './validacao/email-eh-unico.validator';
import { UsuarioQueryService } from './usuario.query.service';
import { UsuarioCommandService } from './usuario.command.service';
import { UsuarioEntity } from '../../database/entities/usuario.entity';

import { AutorizacaoModule } from '../authorization/autorizacao.module';
import { AutenticacaoCoreModule } from '../authentication/autenticacao-core.module';
import { LoggerModule } from 'src/resources/logger.module';
import { UsuarioService } from './usuario.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([UsuarioEntity]),
    AutenticacaoCoreModule,
    AutorizacaoModule,
    LoggerModule,
  ],

  controllers: [UsuarioController],

  providers: [
    UsuarioQueryService,
    UsuarioCommandService,
    EmailEhUnicoValidator,
    UsuarioService,
  ],

  exports: [UsuarioQueryService, UsuarioCommandService],
})
export class UsuarioModule {}
