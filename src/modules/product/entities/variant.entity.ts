import {
    Column,
    Entity,
    Index,
    JoinColumn,
    JoinTable,
    ManyToMany,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { AttributeValue } from './attribute-value.entity';
import { ImageAsset } from '@/shared/types/image-asset.interface';
import { Product } from './product.entity';

@Entity('variants')
@Index(['productId'])
export class Variant {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    sku: string;

    @Column('decimal', { precision: 10, scale: 2, nullable: true })
    priceOverride: number | null;

    @Column({ default: 0 })
    stock: number;

    @Column({ type: 'jsonb', nullable: true })
    image: ImageAsset | null;

    @Column({ default: true })
    isActive: boolean;

    @Column('uuid')
    productId: string;

    @ManyToOne(() => Product, (product) => product.variants, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'productId' })
    product: Product;

    @ManyToMany(() => AttributeValue, (value) => value.variants)
    @JoinTable({
        name: 'variant_attribute_values',
        joinColumn: { name: 'variantId', referencedColumnName: 'id' },
        inverseJoinColumn: { name: 'attributeValueId', referencedColumnName: 'id' },
    })
    attributeValues: AttributeValue[];
}
