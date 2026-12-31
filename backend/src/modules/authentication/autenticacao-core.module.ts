import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AutenticacaoGuard } from './autenticacao.guard';

@Module({
  imports: [
    ConfigModule,

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),

        signOptions: {
          expiresIn: Number(configService.get<string>('JWT_EXPIRATION')) || 3600,
        },
      }),
    }),
  ],

  providers: [AutenticacaoGuard],

  exports: [AutenticacaoGuard, JwtModule],
})
export class AutenticacaoCoreModule {}
