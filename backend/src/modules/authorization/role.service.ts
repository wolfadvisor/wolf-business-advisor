import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleEntity } from '../../database/entities/role.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
  ) {}

  async listarTodos(): Promise<RoleEntity[]> {
    return this.roleRepository.find({
      relations: ['permissions'],
      order: {
        nome: 'ASC',
      },
    });
  }

  async buscarPorId(id: string): Promise<RoleEntity | null> {
    return this.roleRepository.findOne({
      where: { id },
      relations: [`permissions`],
    });
  }
  async buscarPorNome(nome: string): Promise<RoleEntity | null> {
    return this.roleRepository.findOne({
      where: { nome },
      relations: ['permissions'],
    });
  }
}
