import { Module } from '@nestjs/common';
import { IncotermsController } from './incoterms.controller';
import { IncotermsService } from './incoterms.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IncotermEntity } from '../../database/entities/incoterm.entity';
import { LoggerModule } from '../../resources/logger.module';
import { CustomLogger } from '../../resources/custom.module.service';

@Module({
  imports: [TypeOrmModule.forFeature([IncotermEntity]), LoggerModule],
  controllers: [IncotermsController],
  providers: [
    IncotermsService,
    { provide: 'CustomLogger', useExisting: CustomLogger },
  ],
  exports: [IncotermsService],
})
export class IncotermsModule {}
