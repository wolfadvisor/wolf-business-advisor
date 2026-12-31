import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { IUsuarioPayload } from '../users/Interface/IUsuarioPayload';
import { UsuarioService } from '../users/usuario.service';

@Injectable()
export class AutenticacaoService {
  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly jwtService: JwtService,
  ) {}

  async login(email: string, senha: string) {
    const usuario = await this.usuarioService.buscaPorEmail(email);

    if (!usuario) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const payload: IUsuarioPayload = {
      sub: usuario.id,
      email: usuario.email,
      nome: usuario.nome,
    };
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      access_token: accessToken,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
      },
    };
  }

  async validarUsuario(payload: { sub: string; email: string }) {
    const usuario = await this.usuarioService.buscaPorEmail(payload.email);
    if (!usuario || usuario.id !== payload.sub) {
      return null;
    }
    return usuario;
  }
}
