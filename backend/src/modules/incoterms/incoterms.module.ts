import { Module } from '@nestjs/common';
import { IncotermsController } from './incoterms.controller';
import { IncotermsService } from './incoterms.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IncotermEntity } from '../../database/entities/incoterm.entity';

@Module({
  imports: [TypeOrmModule.forFeature([IncotermEntity])],
  controllers: [IncotermsController],
  providers: [IncotermsService],
  exports: [IncotermsService],
})
export class IncotermsModule {}