import {
  Column,
  Entity,
  PrimaryColumn,
} from 'typeorm';

@Entity({ name: 'incoterms' })
export class IncotermEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column()
  code!: string;

  @Column({ nullable: true })
  description!: string | null;

  @Column()
  category!: string;
}