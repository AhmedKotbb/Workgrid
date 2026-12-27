import { AppError } from '../../lib/errors';
import { OrganizationRepository } from './organization.repository';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class SlugService {
  constructor(private readonly organizations: OrganizationRepository) {}

  normalize(value: string) {
    return value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  assertValid(slug: string) {
    if (!SLUG_PATTERN.test(slug)) {
      throw new AppError('Slug must be lowercase and URL-safe', 'BAD_REQUEST');
    }
  }

  async createUniqueSlug(name: string, requestedSlug?: string) {
    const base = this.normalize(requestedSlug || name);
    if (!base) {
      throw new AppError('Slug must be lowercase and URL-safe', 'BAD_REQUEST');
    }

    this.assertValid(base);

    let slug = base;
    let suffix = 2;
    while (await this.organizations.findBySlug(slug)) {
      slug = `${base}-${suffix}`;
      suffix += 1;
    }

    return slug;
  }
}
