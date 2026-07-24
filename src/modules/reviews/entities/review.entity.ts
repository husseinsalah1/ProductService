import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    Unique,
    UpdateDateColumn,
} from 'typeorm';
import { Product } from '@/modules/product/entities/product.entity';

@Entity('reviews')
@Unique(['productId', 'userId'])
@Index(['productId'])
export class Review {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column('uuid')
    productId: string;

    @Column('uuid')
    userId: string;

    @Column({ type: 'smallint' })
    rate: number;

    @Column({ type: 'text', nullable: true })
    comment: string | null;

    @ManyToOne(() => Product, (product) => product.reviews, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'productId' })
    product: Product;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
