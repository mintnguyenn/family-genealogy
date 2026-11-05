import type { Gateway } from '@/connectors'
import { customEventsRepository, personsRepository } from '@/repositories'
import { EVENT_PERSON_FIELDS } from '@/utils/eventPersons'

/** Family members with birthdays or death anniversaries, plus custom family events. */
export async function loadEventSources(gateway: Gateway) {
  const [persons, customEvents] = await Promise.all([
    personsRepository(gateway).listWithEventDates(EVENT_PERSON_FIELDS),
    customEventsRepository(gateway).list()
  ])
  return { persons, customEvents }
}
