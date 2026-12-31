import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PermissionEntity } from '../../database/entities/permission.entity';

@Injectable()
export class PermissionService {
  constructor(
    @InjectRepository(PermissionEntity)
    private readonly permissionRepository: Repository<PermissionEntity>,
  ) {}

  async listarTodos(): Promise<PermissionEntity[]> {
    return this.permissionRepository.find({
      order: {
        codigo: 'ASC',
      },
    });
  }

  async buscarPorId(id: string): Promise<PermissionEntity | null> {
    return this.permissionRepository.findOne({
      where: { id },
    });
  }
  async buscarPorNome(codigo: string): Promise<PermissionEntity | null> {
    return this.permissionRepository.findOne({
      where: { codigo },
    });
  }
}
