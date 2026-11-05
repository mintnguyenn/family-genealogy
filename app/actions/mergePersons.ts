'use server'

import { getIsAdmin } from '@/lib/auth'
import { getPersons, getPrivateDetails, getRelationships } from '@/lib/data'
import { performExcelWrite } from '@/lib/excelAction'
import { mergeFamily } from '@/lib/familyMutations'
import { getServerTranslations } from '@/lib/i18n/server'
import { removeUnusedImage } from '@/lib/localImages'
import {
  mergeIdsProblem,
  previewMerge,
  type MergePreview
} from '@/utils/mergePersons'

/** Counts reported by a completed merge. */
export interface MergeSummary {
  relationships_moved: number
  relationships_dropped: number
  details_fields_filled: number
  person_fields_filled: number
}

export async function loadMergePreview(
  keepId: string,
  dropId: string
): Promise<MergePreview | { error: string }> {
  const [{ t }, isAdmin] = await Promise.all([
    getServerTranslations(),
    getIsAdmin()
  ])
  if (!isAdmin) return { error: t('dataAccessDenied') }
  const problem = mergeIdsProblem(keepId, dropId)
  if (problem)
    return {
      error: t(problem === 'same' ? 'mergeSameMember' : 'mergeInvalidMember')
    }
  const [persons, relationships, privateKeep, privateDrop] = await Promise.all([
    getPersons(),
    getRelationships(),
    getPrivateDetails(keepId),
    getPrivateDetails(dropId)
  ])
  const byId = new Map(persons.map((person) => [person.id, person]))
  const keep = byId.get(keepId)
  const drop = byId.get(dropId)
  if (!keep || !drop) return { error: t('mergeInvalidMember') }
  const preview = previewMerge({
    keep,
    drop,
    relationships: relationships.filter((r) =>
      [r.person_a, r.person_b].some((id) => id === keepId || id === dropId)
    ),
    privateKeep,
    privateDrop,
    lineage: relationships.filter((r) => r.type !== 'marriage'),
    genders: Object.fromEntries(persons.map((p) => [p.id, p.gender]))
  })
  const withNames = (rows: MergePreview['moved']) =>
    rows.map((row) => ({ ...row, otherName: byId.get(row.otherId)?.full_name }))
  return {
    ...preview,
    moved: withNames(preview.moved),
    droppedPair: withNames(preview.droppedPair),
    droppedDuplicates: withNames(preview.droppedDuplicates)
  }
}

export async function mergePersons(
  keepId: string,
  dropId: string
): Promise<{ summary: MergeSummary } | { error: string }> {
  const { t } = await getServerTranslations()
  const problem = mergeIdsProblem(keepId, dropId)
  if (problem)
    return {
      error: t(problem === 'same' ? 'mergeSameMember' : 'mergeInvalidMember')
    }
  let droppedAvatar: string | null | undefined
  const result = await performExcelWrite((data) => {
    droppedAvatar = data.persons.find(
      (person) => person.id === dropId
    )?.avatar_url
    return mergeFamily(data, keepId, dropId)
  })
  if (!result.ok) return { error: result.error }
  await removeUnusedImage(droppedAvatar).catch((error) =>
    console.error('Could not clean up merged avatar:', error)
  )
  return { summary: result.value }
}
