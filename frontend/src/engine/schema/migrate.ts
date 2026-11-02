import { InvitationConfig } from '../../types';
import { sampleInvitation } from '../../data/sampleInvitation';
import { CURRENT_SCHEMA_VERSION } from './invitationSchema';

/**
 * Ensures older or incomplete InvitationConfig objects are safely migrated
 * to the latest schemaVersion without losing user customizations.
 */
export function migrateInvitationConfig(raw: Partial<InvitationConfig>): InvitationConfig {
  const base = sampleInvitation.config;
  return {
    ...base,
    ...raw,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    mempelai: {
      wanita: { ...base.mempelai.wanita, ...(raw.mempelai?.wanita || {}) },
      pria: { ...base.mempelai.pria, ...(raw.mempelai?.pria || {}) },
    },
    musik: { ...base.musik, ...(raw.musik || {}) },
    amplopDigital: {
      ...base.amplopDigital,
      ...(raw.amplopDigital || {}),
      rekening: raw.amplopDigital?.rekening || base.amplopDigital.rekening,
    },
    tampilan: { ...base.tampilan, ...(raw.tampilan || {}) },
    teksKustom: { ...base.teksKustom, ...(raw.teksKustom || {}) },
    sections: raw.sections && raw.sections.length > 0 ? raw.sections : base.sections,
  };
}
