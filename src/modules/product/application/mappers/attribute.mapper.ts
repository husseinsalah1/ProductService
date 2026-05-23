import { Attribute } from '../../entities/attribute.entity';

export class AttributeMapper {
    static toResponse(attribute: Attribute) {
        return {
            id: attribute.id,
            name: attribute.name,
            values: (attribute.values ?? []).map((value) => ({
                id: value.id,
                value: value.value,
            })),
            createdAt: attribute.createdAt,
            updatedAt: attribute.updatedAt,
        };
    }
}
