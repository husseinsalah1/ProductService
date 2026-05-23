export function slugify(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export async function resolveUniqueSlug(
    base: string,
    exists: (slug: string) => Promise<boolean>,
): Promise<string> {
    const baseSlug = slugify(base) || 'product';
    let slug = baseSlug;
    let counter = 2;

    while (await exists(slug)) {
        slug = `${baseSlug}-${counter}`;
        counter += 1;
    }

    return slug;
}
