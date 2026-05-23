import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { IVariantRepository } from "../../domain/repositories/variant.repository.port";
import { Variant } from "../../entities/variant.entity";

@Injectable()
export class TypeormVariantRepository implements IVariantRepository {
    constructor(
        @InjectRepository(Variant)
        private readonly variantRepository: Repository<Variant>,
    ) { }

    create(variant: Variant): Variant {
        return this.variantRepository.create(variant);
    }

    async save(variant: Variant): Promise<Variant> {
        return this.variantRepository.save(variant);
    }

    async findAll(): Promise<Variant[]> {
        return this.variantRepository.find({
            relations: ['attributeValues', 'attributeValues.attribute'],
        });
    }

    async findById(id: string): Promise<Variant | null> {
        return this.variantRepository.findOne({
            where: { id },
            relations: ['attributeValues', 'attributeValues.attribute'],
        });
    }

    async remove(variant: Variant): Promise<Variant> {
        return this.variantRepository.remove(variant);
    }
}
