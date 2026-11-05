import { getPersons, getRelationships } from '@/lib/data'
import type {
  DatedPerson,
  LinkedRelative
} from '@/utils/relationshipValidation'

export function relativeDateChecks(
  before: DatedPerson,
  after: Omit<DatedPerson, 'id'>
) {
  const birth =
    after.birth_year != null &&
    (before.birth_year !== after.birth_year ||
      (before.birth_month ?? null) !== after.birth_month ||
      (before.birth_day ?? null) !== after.birth_day)
  const parentDeath =
    birth ||
    before.gender !== after.gender ||
    (before.death_year ?? null) !== after.death_year ||
    (before.death_month ?? null) !== after.death_month ||
    (before.death_day ?? null) !== after.death_day
  return { birth, parentDeath }
}

export interface SavedRelatives {
  parents: LinkedRelative[]
  children: LinkedRelative[]
}

export async function loadSavedRelatives(
  personId: string
): Promise<SavedRelatives> {
  const [persons, relationships] = await Promise.all([
    getPersons(),
    getRelationships()
  ])
  const parents = new Map<string, boolean>(),
    children = new Map<string, boolean>()
  for (const rel of relationships) {
    if (rel.type !== 'biological_child' && rel.type !== 'adopted_child')
      continue
    const adopted = rel.type === 'adopted_child'
    if (rel.person_a === personId)
      children.set(
        rel.person_b,
        (children.get(rel.person_b) ?? true) && adopted
      )
    if (rel.person_b === personId)
      parents.set(rel.person_a, (parents.get(rel.person_a) ?? true) && adopted)
  }
  return {
    parents: persons
      .filter((p) => parents.has(p.id))
      .map((p) => ({ ...p, adopted: parents.get(p.id) })),
    children: persons
      .filter((p) => children.has(p.id))
      .map((p) => ({ ...p, adopted: children.get(p.id) }))
  }
}
