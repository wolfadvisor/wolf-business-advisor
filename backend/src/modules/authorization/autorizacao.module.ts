import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuarioEntity } from '../../database/entities/usuario.entity';
import { PermissionEntity } from '../../database/entities/permission.entity';
import { RoleEntity } from '../../database/entities/role.entity';
import { PermissionGuard } from './permission.guard';
import { PermissionService } from './permission.service';
import { RoleService } from './role.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([RoleEntity, PermissionEntity, UsuarioEntity]),
  ],
  providers: [RoleService, PermissionService, PermissionGuard],
  exports: [TypeOrmModule, RoleService, PermissionService, PermissionGuard],
})
export class AutorizacaoModule {}
