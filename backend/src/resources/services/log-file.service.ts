import { Injectable } from '@nestjs/common';
import { appendFile, mkdir } from 'fs/promises';
import { join } from 'path';

@Injectable()
export class LogFileService {
  private readonly diretorioLogs = join(process.cwd(), 'logs');

  async gravar(arquivo: string, mensagem: string): Promise<void> {
    await mkdir(this.diretorioLogs, { recursive: true });

    const caminhoArquivo = join(this.diretorioLogs, arquivo);

    await appendFile(caminhoArquivo, `${mensagem}\n`, 'utf8');
  }
}
