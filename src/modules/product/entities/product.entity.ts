import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    JoinTable,
    ManyToMany,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
    Unique,
    UpdateDateColumn,
} from 'typeorm';
import { Attribute } from './attribute.entity';
import { Variant } from './variant.entity';
import { Category } from 'src/modules/category/entities/category.entity';
import { ImageAsset } from '@/shared/types/image-asset.interface';
import { Review } from '@/modules/reviews/entities/review.entity';

@Entity('products')
@Unique(['slug'])
export class Product {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column()
    slug: string;

    @Column('text')
    description: string;

    @Column('decimal', { precision: 10, scale: 2 })
    basePrice: number;

    @Column('uuid')
    categoryId: string;

    @Column('uuid')
    supplierId: string;

    @ManyToOne(() => Category, (category) => category.products)
    @JoinColumn({ name: 'categoryId' })
    category: Category;

    @ManyToMany(() => Attribute, (attribute) => attribute.products)
    @JoinTable({
        name: 'product_attributes',
        joinColumn: { name: 'productId', referencedColumnName: 'id' },
        inverseJoinColumn: { name: 'attributeId', referencedColumnName: 'id' },
    })
    attributes: Attribute[];

    @OneToMany(() => Variant, (variant) => variant.product, {
        cascade: true,
    })
    variants: Variant[];

    @OneToMany(() => Review, (review) => review.product)
    reviews: Review[];

    @Column({ type: 'jsonb', nullable: true })
    mainImage: ImageAsset | null;

    @Column({ type: 'jsonb', nullable: true })
    images: ImageAsset[] | null;

    @Column({ default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
