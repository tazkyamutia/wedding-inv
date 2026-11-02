import { mockTemplates } from '../data/templates';

export const legacyTemplateLink = (id: string): string =>
  mockTemplates.some((t) => t.slug === id) ? `/template/${id}` : '/template';
