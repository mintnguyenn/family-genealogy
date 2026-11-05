import {
  parseKinshipTerms,
  type KinshipTermMap
} from '@/core/kinship/kinshipCustomTerms'
import { MAX_INTRODUCTION } from '@/utils/familySettings'

export interface FamilySettingsExport {
  introduction: string
  kinship_terms: KinshipTermMap
}

export interface BackupExtras {
  /** Missing when the database had no settings table (= keep the settings). */
  family_settings?: FamilySettingsExport
}

/** A stored or imported settings row as an export row; null when it is not one. */
export function toSettingsExport(value: unknown): FamilySettingsExport | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const row = value as Record<string, unknown>
  const introduction = row.introduction ?? ''
  if (
    typeof introduction !== 'string' ||
    introduction.length > MAX_INTRODUCTION
  )
    return null
  return { introduction, kinship_terms: parseKinshipTerms(row.kinship_terms) }
}

/** True when the family settings of an import file can be restored. */
export function areValidExtras(payload: Record<string, unknown>): boolean {
  const settings = payload.family_settings
  return settings === undefined || toSettingsExport(settings) !== null
}
