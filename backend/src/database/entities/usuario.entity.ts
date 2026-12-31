import { Exclude } from 'class-transformer';
import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { RoleEntity } from './role.entity';

@Entity({ name: 'usuarios' })
export class UsuarioEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({
    type: 'varchar',
    length: 100,
  })
  nome!: string;

  @Column({
    type: 'varchar',
    length: 70,
  })
  email!: string;

  @Exclude()
  @Column({
    type: 'varchar',
    length: 255,
  })
  senha!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt!: Date | null;

  @ManyToMany(() => RoleEntity, (role) => role.usuarios)
  @JoinTable({
    name: 'usuarios_roles',
    joinColumn: {
      name: 'usuario_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'role_id',
      referencedColumnName: 'id',
    },
  })
  roles!: RoleEntity[];
}
