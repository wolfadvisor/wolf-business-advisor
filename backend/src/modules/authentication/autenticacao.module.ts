import { Module } from '@nestjs/common';

import { UsuarioModule } from '../users/usuario.module';

import { AutenticacaoService } from './autenticacao.service';
import { AutenticacaoController } from './autenticacao.controller';
import { AutenticacaoCoreModule } from './autenticacao-core.module';

@Module({
  imports: [UsuarioModule, AutenticacaoCoreModule],

  controllers: [AutenticacaoController],

  providers: [AutenticacaoService],

  exports: [AutenticacaoCoreModule],
})
export class AutenticacaoModule {}
