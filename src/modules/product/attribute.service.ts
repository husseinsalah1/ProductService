import {
    BadRequestException,
    Injectable,
    NotFoundException,
    OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Attribute } from './entities/attribute.entity';
import { AttributeValue } from './entities/attribute-value.entity';
import { DEFAULT_ATTRIBUTES } from './application/constants/default-attributes';

export interface VariantAttributeInput {
    attributeValueIds: string[];
}

@Injectable()
export class AttributeService implements OnModuleInit {
    constructor(
        @InjectRepository(Attribute)
        private readonly attributeRepository: Repository<Attribute>,
        @InjectRepository(AttributeValue)
        private readonly attributeValueRepository: Repository<AttributeValue>,
    ) { }

    async onModuleInit(): Promise<void> {
        await this.seedDefaults();
    }

    async findAll(): Promise<Attribute[]> {
        return this.attributeRepository.find({
            relations: ['values'],
            order: { name: 'ASC' },
        });
    }

    async findOne(id: string): Promise<Attribute> {
        const attribute = await this.attributeRepository.findOne({
            where: { id },
            relations: ['values'],
        });

        if (!attribute) {
            throw new NotFoundException(`Attribute with id ${id} not found`);
        }

        return attribute;
    }

    async findByIdsWithValues(ids: string[]): Promise<Attribute[]> {
        if (!ids.length) {
            return [];
        }

        return this.attributeRepository.find({
            where: { id: In(ids) },
            relations: ['values'],
        });
    }

  validateVariantAttributes(
      attributeIds: string[] | undefined,
      variants: VariantAttributeInput[],
  ): Attribute[] {
      const hasVariants = variants.length > 0;

      if (!hasVariants) {
          if (attributeIds?.length) {
              throw new BadRequestException('Simple products cannot define attributes');
          }

          return [];
      }

      if (!attributeIds?.length) {
          throw new BadRequestException('Variant products must specify attributeIds');
      }

      return attributeIds.map((id) => ({ id } as Attribute));
  }

  async validateVariantAttributeValues(
      attributeIds: string[],
      variants: VariantAttributeInput[],
  ): Promise<void> {
      const attributes = await this.findByIdsWithValues(attributeIds);

      if (attributes.length !== attributeIds.length) {
          throw new BadRequestException('One or more attributeIds are invalid');
      }

      const allowedValueIds = new Set(
          attributes.flatMap((attribute) => attribute.values.map((value) => value.id)),
      );
      const attributeIdByValueId = new Map(
          attributes.flatMap((attribute) =>
              attribute.values.map((value) => [value.id, attribute.id] as const),
          ),
      );

      for (const variant of variants) {
          const usedAttributeIds = new Set<string>();

          for (const valueId of variant.attributeValueIds) {
              if (!allowedValueIds.has(valueId)) {
                  throw new BadRequestException(
                      `Attribute value ${valueId} is not allowed for this product`,
                  );
              }

              const attributeId = attributeIdByValueId.get(valueId);
              if (attributeId) {
                  if (usedAttributeIds.has(attributeId)) {
                      throw new BadRequestException(
                          'Each variant can have only one value per attribute',
                      );
                  }

                  usedAttributeIds.add(attributeId);
              }
          }

          if (usedAttributeIds.size !== attributeIds.length) {
              throw new BadRequestException(
                  'Each variant must have exactly one value for each product attribute',
              );
          }
      }
  }

    private async seedDefaults(): Promise<void> {
        for (const definition of DEFAULT_ATTRIBUTES) {
            let attribute = await this.attributeRepository.findOne({
                where: { name: definition.name },
                relations: ['values'],
            });

            if (!attribute) {
                attribute = this.attributeRepository.create({
                    name: definition.name,
                    values: definition.values.map((value) => ({ value })),
                });
                await this.attributeRepository.save(attribute);
                continue;
            }

            const existingValues = new Set(attribute.values.map((value) => value.value));
            const missingValues = definition.values.filter((value) => !existingValues.has(value));

            if (missingValues.length) {
                await this.attributeValueRepository.save(
                    missingValues.map((value) =>
                        this.attributeValueRepository.create({
                            value,
                            attributeId: attribute!.id,
                        }),
                    ),
                );
            }
        }
    }
}
