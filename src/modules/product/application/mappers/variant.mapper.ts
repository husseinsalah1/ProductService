import { AttributeValue } from '../../entities/attribute-value.entity';
import { Variant } from '../../entities/variant.entity';
import { CreateVariantDto } from '../../dto/create-variant.dto';
import { UpdateVariantDto } from '../../dto/update-variant.dto';
import { CreateVariantCommand, UpdateVariantCommand } from '../commands/variant.commands';

export class VariantMapper {
    static toCreateCommand(
        dto: CreateVariantDto,
        productId: string,
        image?: Express.Multer.File,
    ): CreateVariantCommand {
        return {
            sku: dto.sku,
            productId,
            attributeValueIds: dto.attributeValueIds,
            priceOverride: dto.priceOverride,
            stock: dto.stock,
            image,
        };
    }

    static toUpdateCommand(
        dto: UpdateVariantDto,
        image?: Express.Multer.File,
    ): UpdateVariantCommand {
        return {
            sku: dto.sku,
            attributeValueIds: dto.attributeValueIds,
            priceOverride: dto.priceOverride,
            stock: dto.stock,
            isActive: dto.isActive,
            removeImage: dto.removeImage,
            image,
        };
    }

    static toResponse(variant: Variant) {
        return {
            id: variant.id,
            sku: variant.sku,
            productId: variant.productId,
            attributeValues: variant.attributeValues?.map((attributeValue) => ({
                id: attributeValue.id,
                value: attributeValue.value,
                attributeId: attributeValue.attributeId,
                attribute: attributeValue.attribute
                    ? { id: attributeValue.attribute.id, name: attributeValue.attribute.name }
                    : undefined,
            })) ?? [],
            priceOverride: variant.priceOverride,
            stock: variant.stock,
            isActive: variant.isActive,
            image: variant.image ?? null,
        };
    }

    static toAttributeValueRefs(ids: string[]): AttributeValue[] {
        return ids.map((id) => ({ id } as AttributeValue));
    }
}
