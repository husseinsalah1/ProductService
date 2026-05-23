import {
    Column,
    CreateDateColumn,
    Entity,
    ManyToMany,
    OneToMany,
    PrimaryGeneratedColumn,
    Unique,
    UpdateDateColumn,
} from 'typeorm';
import { AttributeValue } from './attribute-value.entity';
import { Product } from './product.entity';

@Entity('attributes')
@Unique(['name'])
export class Attribute {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @OneToMany(() => AttributeValue, (value) => value.attribute, {
        cascade: true,
    })
    values: AttributeValue[];

    @ManyToMany(() => Product, (product) => product.attributes)
    products: Product[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
