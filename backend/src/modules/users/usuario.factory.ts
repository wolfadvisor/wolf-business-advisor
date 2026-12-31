import { UsuarioEntity } from '../../database/entities/usuario.entity';
import { v4 as randomUUID } from 'uuid';

export class UsuarioFactory {
  static create(overrides: Partial<UsuarioEntity> = {}): UsuarioEntity {
    return {
      id: overrides.id || randomUUID(),
      nome: overrides.nome || 'Default User',
      email: overrides.email || 'default@teste.com',
      senha: overrides.senha || 'Senha@123',
      createdAt: overrides.createdAt || new Date(),
      updatedAt: overrides.updatedAt || new Date(),
      deletedAt: overrides.deletedAt,
      ...overrides,
    } as UsuarioEntity;
  }

  static withAdmin(overrides: Partial<UsuarioEntity> = {}): UsuarioEntity {
    return {
      id: overrides.id || randomUUID(),
      nome: overrides.nome || 'Admin User',
      email: overrides.email || 'admin@teste.com',
      senha: overrides.senha || 'Admin@123',
      roles: [],
      ...overrides,
    } as UsuarioEntity;
  }

  static withClient(overrides: Partial<UsuarioEntity> = {}): UsuarioEntity {
    return {
      id: overrides.id || randomUUID(),
      nome: overrides.nome || 'Client User',
      email: overrides.email || 'client@teste.com',
      senha: overrides.senha || 'Client@123',
      ...overrides,
    } as UsuarioEntity;
  }

  static random(overrides: Partial<UsuarioEntity> = {}): UsuarioEntity {
    return {
      id: overrides.id || randomUUID(),
      nome: overrides.nome || `User ${Math.floor(Math.random() * 1000)}`,
      email:
        overrides.email || `user${Math.floor(Math.random() * 1000)}@teste.com`,
      senha: overrides.senha || 'Temp@123',
      ...overrides,
    } as UsuarioEntity;
  }
}
