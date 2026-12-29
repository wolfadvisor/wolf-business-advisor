import { Module } from '@nestjs/common';
import { IncotermsController } from './incoterms.controller';
import { IncotermsService } from './incoterms.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IncotermEntity } from '../../database/entities/incoterm.entity';
import { CustomLogger } from '../../resources/custom.module.service';

@Module({
  imports: [TypeOrmModule.forFeature([IncotermEntity, CustomLogger])],
  controllers: [IncotermsController],
  providers: [IncotermsService, CustomLogger],
  exports: [IncotermsService],
})
export class IncotermsModule {}
