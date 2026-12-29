import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'incoterms' })
export class IncotermEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({
    type: 'varchar',
    length: 3,
  })
  code!: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  description!: string | null;

  @Column({
    type: 'varchar',
    length: 50,
  })
  category!: string;
}
