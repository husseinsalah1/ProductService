import { Variant } from "../../entities/variant.entity";

export const TYPEORM_VARIANT_REPOSITORY = 'TYPEORM_VARIANT_REPOSITORY';

export interface IVariantRepository {
    create(variant: Partial<Variant>): Variant;
    save(variant: Partial<Variant>): Promise<Variant>;
    findAll(): Promise<Variant[]>;
    findById(id: string): Promise<Variant | null>;
    remove(variant: Variant): Promise<Variant>;
}
