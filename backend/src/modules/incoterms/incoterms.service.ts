import {
  Inject,
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IncotermEntity } from '../../database/entities/incoterm.entity';
import { CreateIncotermDto } from './dto/create-incoterm.dto';
import { UpdateIncotermDto } from './dto/update-incoterm.dto';
import { ResponseIncotermDto } from './dto/response-incoterm.dto';

@Injectable()
export class IncotermsService {
  constructor(
    @InjectRepository(IncotermEntity)
    private readonly incotermRepository: Repository<IncotermEntity>,
    @Inject('CustomLogger') private readonly logger: any,
  ) {}

  private normalizarCodigo(code: string): string {
    return code.trim().toUpperCase();
  }

  async criar(request: CreateIncotermDto): Promise<ResponseIncotermDto> {
    const code = this.normalizarCodigo(request.code);
    const codeExists = await this.incotermRepository.existsBy({
      code,
    });
    if (codeExists) {
      throw new ConflictException(
        'ConflictException: Já existe um incoterm cadastrado com este código',
      );
    }

    const entity = this.incotermRepository.create({
      code,
      description: request.description,
      category: request.category,
    } as IncotermEntity);

    const result = await this.incotermRepository.save(entity);

    return {
      id: result.id,
      code: result.code,
      description: result.description,
      category: result.category,
    } as ResponseIncotermDto;
  }

  async buscarPorId(id: string): Promise<ResponseIncotermDto> {
    const incoterm = await this.incotermRepository.findOneBy({ id });
    if (!incoterm) {
      throw new NotFoundException('NotFoundException: Incoterm não encontrado');
    }
    return {
      id: incoterm.id,
      code: incoterm.code,
      description: incoterm.description,
      category: incoterm.category,
    } as ResponseIncotermDto;
  }

  async listar(): Promise<ResponseIncotermDto[]> {
    const incoterms = await this.incotermRepository.find();
    return incoterms.map((i) => ({
      id: i.id,
      code: i.code,
      description: i.description,
      category: i.category,
    }));
  }

  async atualizar(
    id: string,
    request: UpdateIncotermDto,
  ): Promise<ResponseIncotermDto> {
    const existingIncoterm = await this.incotermRepository.findOneBy({ id });
    if (!existingIncoterm) {
      throw new NotFoundException('NotFoundException: Incoterm não encontrado');
    }

    // Verificar código duplicado (excluindo o próprio registro sendo atualizado)
    if (
      (request as any).code !== undefined &&
      (request as any).code !== existingIncoterm.code
    ) {
      const codeToCheck = this.normalizarCodigo((request as any).code);
      const codeExists = await this.incotermRepository.existsBy({
        code: codeToCheck,
      });
      if (codeExists) {
        throw new ConflictException(
          'ConflictException: Já existe um incoterm cadastrado com este código',
        );
      }
    }

    // Permitir manter o próprio código durante atualização
    const updateData: any = { ...existingIncoterm };
    if ((request as any).code !== undefined)
      updateData.code = this.normalizarCodigo((request as any).code);
    if ((request as any).description !== undefined)
      updateData.description = (request as any).description;
    if ((request as any).category !== undefined)
      updateData.category = (request as any).category;

    const result = await this.incotermRepository.save(
      updateData as IncotermEntity,
    );

    return {
      id: result.id,
      code: result.code,
      description: result.description,
      category: result.category,
    } as ResponseIncotermDto;
  }

  async deletar(id: string): Promise<void> {
    const existingIncoterm = await this.incotermRepository.findOneBy({ id });
    if (!existingIncoterm) {
      throw new NotFoundException('NotFoundException: Incoterm não encontrado');
    }

    try {
      await this.incotermRepository.remove(existingIncoterm);
    } catch (error) {
      if ((error as any).code === '23503') {
        throw new ConflictException(
          'ConflictException: Não é possível excluir o incoterm porque ele possui relacionamentos com contratos',
        );
      }
      if ((error as any).code === '23505') {
        throw new ConflictException(
          'ConflictException: Violacão de índice único ao excluir',
        );
      }
      throw error;
    }
  }
}
