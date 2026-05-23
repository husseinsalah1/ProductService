import {
    Column,
    Entity,
    JoinColumn,
    ManyToMany,
    ManyToOne,
    PrimaryGeneratedColumn,
    Unique,
} from 'typeorm';
import { Attribute } from './attribute.entity';
import { Variant } from './variant.entity';

@Entity('attribute_values')
@Unique(['attributeId', 'value'])
export class AttributeValue {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    value: string;

    @Column('uuid')
    attributeId: string;

    @ManyToOne(() => Attribute, (attribute) => attribute.values, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'attributeId' })
    attribute: Attribute;

    @ManyToMany(() => Variant, (variant) => variant.attributeValues)
    variants: Variant[];
}
