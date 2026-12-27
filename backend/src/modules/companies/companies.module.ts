import { Module } from '@nestjs/common';
import { CompaniesController } from './companies.controller';
import { CompaniesService } from './companies.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyEntity } from '../../database/entities/CompanyEntity';
import { EmailEhUnicoValidator } from 'src/resources/dto/email-eh-unico.validator';

@Module({
  imports: [TypeOrmModule.forFeature([CompanyEntity])],
  controllers: [CompaniesController],
  providers: [CompaniesService, EmailEhUnicoValidator],
  exports: [CompaniesService],
})
export class CompaniesModule {}
