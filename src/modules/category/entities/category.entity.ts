import { ImageAsset } from "@/shared/types/image-asset.interface";
import { Product } from "src/modules/product/entities/product.entity";
import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from "typeorm";

@Entity('categories')
@Unique(['slug'])
export class Category {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column()
    slug: string;

    @Column()
    description: string;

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

    @OneToMany(() => Product, product => product.category)
    products: Product[];
}   