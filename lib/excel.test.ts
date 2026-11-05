import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

import { describe, expect, test } from 'bun:test'
import ExcelJS from 'exceljs'

import { validateImportPayload } from '@/utils/backupPayload'

import {
  decodeWorkbook,
  parseFamilyWorkbook,
  readFamilyWorkbook,
  updateFamilyWorkbook
} from './excel'

// Independent of the user's editable workbook.
const father = '11111111-1111-4111-8111-111111111111'
const mother = '22222222-2222-4222-8222-222222222222'
const children = [
  '33333333-3333-4333-8333-333333333333',
  '44444444-4444-4444-8444-444444444444'
]
const fixture = new ExcelJS.Workbook()
fixture.addWorksheet('persons').addRows([
  ['id', 'full_name', 'gender', 'birth_year', 'is_in_law'],
  [father, 'Ba mẫu', 'male', 1980, false],
  [mother, 'Mẹ mẫu', 'female', 1982, true],
  [children[0], 'Con trai mẫu', 'male', 2010, false],
  [children[1], 'Con gái mẫu', 'female', 2014, false]
])
fixture
  .addWorksheet('relationships')
  .addRows([
    ['id', 'type', 'person_a', 'person_b'],
    ['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'marriage', father, mother],
    ...children.flatMap((child, i) =>
      [father, mother].map((parent, j) => [
        `aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa${2 + i * 2 + j}`,
        'biological_child',
        parent,
        child
      ])
    )
  ])
const sample = Buffer.from(await fixture.xlsx.writeBuffer())
const parse = (workbook: ExcelJS.Workbook) =>
  parseFamilyWorkbook(workbook, '2026-11-05T00:00:00.000Z')

async function withWorkbook(run: (file: string) => Promise<void>) {
  const root = resolve(tmpdir())
  const directory = await mkdtemp(join(root, 'family-excel-test-'))
  try {
    const file = join(directory, 'family.xlsx')
    await writeFile(file, sample)
    await run(file)
  } finally {
    if (dirname(directory) !== root)
      throw new Error('Unexpected test cleanup path')
    await rm(directory, { recursive: true, force: true })
  }
}

describe('Excel data adapter', () => {
  test('loads a family from disk with both parents linked to each child', async () => {
    await withWorkbook(async (file) => {
      const { persons, relationships } = await readFamilyWorkbook(file)
      expect(persons).toHaveLength(4)
      expect(relationships).toHaveLength(5)
      for (const child of children) {
        expect(
          relationships
            .filter(
              (link) =>
                link.type === 'biological_child' && link.person_b === child
            )
            .map((link) => link.person_a)
            .sort()
        ).toEqual([father, mother])
      }
    })
  })

  test('normalizes Excel cells, fills optional fields and excludes private columns', async () => {
    const workbook = await decodeWorkbook(sample)
    const sheet = workbook.getWorksheet('persons')!
    sheet.getCell('D2').value = '1980'
    sheet.getCell('E2').value = 'FALSE'
    sheet.getCell('E3').value = 'true'
    sheet.getCell('F1').value = 'phone_number'
    sheet.getCell('F2').value = '0900000000'
    sheet.addRow(['', '', '', '', ''])
    const { persons } = parse(workbook)
    expect(persons).toHaveLength(4)
    expect(persons[0]).toMatchObject({
      birth_year: 1980,
      is_in_law: false,
      death_year: null,
      avatar_url: null
    })
    expect(persons[1].is_in_law).toBe(true)
    expect(persons[0]).not.toHaveProperty('phone_number')
    sheet.getCell('E2').value = 'yes'
    expect(() => parse(workbook)).toThrow('must be TRUE or FALSE')
  })

  test('requires sheets and unambiguous column names', async () => {
    const workbook = await decodeWorkbook(sample)
    workbook.getWorksheet('persons')!.getCell('B1').value = 'name'
    expect(() => parse(workbook)).toThrow('missing column "persons.full_name"')
    workbook.getWorksheet('persons')!.getCell('B1').value = 'id'
    expect(() => parse(workbook)).toThrow('duplicate column')
    workbook.getWorksheet('persons')!.getCell('B1').value = 'full_name'
    workbook.removeWorksheet(workbook.getWorksheet('relationships')!.id)
    expect(() => parse(workbook)).toThrow('missing sheet "relationships"')
  })

  test('accepts an empty family with events, while imports still require people', async () => {
    const workbook = await decodeWorkbook(sample)
    for (const sheet of workbook.worksheets)
      sheet.eachRow((row, index) => {
        if (index > 1) row.values = []
      })
    workbook.addWorksheet('custom_events').addRows([
      ['id', 'name', 'event_date'],
      ['bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Họp gia đình', '2026-12-01']
    ])
    const data = parse(workbook)
    expect(data.persons).toEqual([])
    expect(data.custom_events).toHaveLength(1)
    expect(
      validateImportPayload({ persons: [], relationships: [] }, (key) => key)
    ).toBe('emptyBackup')
    workbook
      .getWorksheet('relationships')!
      .addRow([
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
        'marriage',
        father,
        mother
      ])
    expect(() => parse(workbook)).toThrow(/quan hệ/i)
  })

  test('rereads edits without rewriting the workbook and reports missing files', async () => {
    await withWorkbook(async (file) => {
      await readFamilyWorkbook(file)
      expect((await readFile(file)).equals(sample)).toBe(true)
      const workbook = await decodeWorkbook(sample)
      workbook.getWorksheet('persons')!.getCell('B2').value = 'Tên mới'
      const edited = Buffer.from(await workbook.xlsx.writeBuffer())
      await writeFile(file, edited)
      expect((await readFamilyWorkbook(file)).persons[0].full_name).toBe(
        'Tên mới'
      )
      expect((await readFile(file)).equals(edited)).toBe(true)
      await expect(
        readFamilyWorkbook(join(dirname(file), 'missing.xlsx'))
      ).rejects.toThrow('ENOENT')
      await expect(readFamilyWorkbook(file + '.xls')).rejects.toThrow('.xlsx')
    })
  })

  test('preserves custom sheets, columns, styles and a backup when writing', async () => {
    await withWorkbook(async (file) => {
      const workbook = await decodeWorkbook(sample)
      workbook.addWorksheet('Notes').getCell('A1').value = 'Keep this sheet'
      const sheet = workbook.getWorksheet('persons')!
      const birthYear = { formula: '1900+80', result: '1980' }
      sheet.getCell('D2').value = birthYear
      sheet.getCell('D3').value = { formula: '1900+82', result: 1982 }
      sheet.getCell('F1').value = 'custom_column'
      sheet.getCell('F2').value = 'Keep this column'
      sheet.getCell('A1').font = { bold: true }
      await writeFile(file, Buffer.from(await workbook.xlsx.writeBuffer()))
      const original = await readFile(file)
      await updateFamilyWorkbook((data) => {
        data.persons[0].full_name = 'Đã lưu'
        data.persons[1].birth_year = 1983
      }, file)
      expect((await readFamilyWorkbook(file)).persons[0].full_name).toBe(
        'Đã lưu'
      )
      expect((await readFile(file + '.bak')).equals(original)).toBe(true)
      const saved = await decodeWorkbook(await readFile(file))
      expect(saved.getWorksheet('persons')!.getCell('D2').value).toEqual(
        birthYear
      )
      expect(saved.getWorksheet('persons')!.getCell('D3').value).toBe(1983)
      expect(saved.getWorksheet('Notes')!.getCell('A1').value).toBe(
        'Keep this sheet'
      )
      expect(saved.getWorksheet('persons')!.getCell('F2').value).toBe(
        'Keep this column'
      )
      expect(saved.getWorksheet('persons')!.getCell('A1').font.bold).toBe(true)
    })
  })

  test('serializes simultaneous writers without losing changes', async () => {
    await withWorkbook(async (file) => {
      await Promise.all(
        ['A', 'B', 'C', 'D'].map((letter) =>
          updateFamilyWorkbook(async (data) => {
            await new Promise((resolve) => setTimeout(resolve, 20))
            data.persons[0].other_names =
              (data.persons[0].other_names ?? '') + letter
          }, file)
        )
      )
      expect(
        (await readFamilyWorkbook(file)).persons[0].other_names
          ?.split('')
          .sort()
          .join('')
      ).toBe('ABCD')
    })
  })

  test('round-trips photo tags by both IDs and preserves custom tag columns', async () => {
    await withWorkbook(async (file) => {
      expect((await readFamilyWorkbook(file)).gallery_item_persons).toEqual([])
      const workbook = await decodeWorkbook(sample)
      const photos = [
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
      ]
      workbook
        .addWorksheet('gallery')
        .addRows([
          ['id', 'title', 'image_url', 'created_by'],
          ...photos.map((id) => [id, 'Test photo', '/example.png', 'Legacy'])
        ])
      const tags = workbook.addWorksheet('gallery_item_persons')
      tags.addRows([
        ['gallery_item_id', 'person_id', 'custom_column'],
        [photos[0], father, 'Keep this'],
        [photos[0], mother],
        [photos[1], father]
      ])
      tags.getCell('A2').font = { italic: true }
      await writeFile(file, Buffer.from(await workbook.xlsx.writeBuffer()))
      await updateFamilyWorkbook((data) => {
        expect(data.gallery_items[0].created_by).toBeNull()
        data.gallery_items[0].title = 'Edited'
        data.gallery_item_persons = data.gallery_item_persons.filter(
          (tag) => tag.person_id !== mother
        )
        data.gallery_item_persons.push({
          gallery_item_id: photos[1],
          person_id: children[0]
        })
      }, file)
      expect((await readFamilyWorkbook(file)).gallery_item_persons).toEqual([
        { gallery_item_id: photos[0], person_id: father },
        { gallery_item_id: photos[1], person_id: father },
        { gallery_item_id: photos[1], person_id: children[0] }
      ])
      const saved = await decodeWorkbook(await readFile(file))
      expect(saved.getWorksheet('gallery')!.getCell('D2').value).toBe('Legacy')
      const savedTags = saved.getWorksheet('gallery_item_persons')!
      expect(savedTags.getCell('C2').value).toBe('Keep this')
      expect(savedTags.getCell('A2').font.italic).toBe(true)
      savedTags.addRow([photos[0], father])
      expect(() => parse(saved)).toThrow('without duplicates')
      savedTags.lastRow!.getCell(2).value = photos[0]
      expect(() => parse(saved)).toThrow('existing photos and members')
    })
  })

  test('reads older sheets, then saves divorce and editable family settings', async () => {
    await withWorkbook(async (file) => {
      const setup = await decodeWorkbook(sample)
      setup.addWorksheet('family_settings').addRows([
        ['key', 'value'],
        ['introduction', 'Family'],
        ['term:Bố', 'Cha'],
        ['external', 'Keep']
      ])
      await writeFile(file, Buffer.from(await setup.xlsx.writeBuffer()))
      await updateFamilyWorkbook((data) => {
        const couple = data.relationships[0]
        expect(couple).toMatchObject({ divorced: false, divorce_year: null })
        couple.divorced = true
        couple.divorce_year = 2012
        const settings = data.family_settings[0]
        expect(settings).toEqual({
          id: 1,
          introduction: 'Family',
          kinship_terms: { Bố: 'Cha' }
        })
        settings.kinship_terms = { Mẹ: 'Má' }
      }, file)
      const data = await readFamilyWorkbook(file)
      expect(data.relationships[0]).toMatchObject({
        divorced: true,
        divorce_year: 2012
      })
      expect(data.family_settings[0].kinship_terms).toEqual({ Mẹ: 'Má' })
      const saved = await decodeWorkbook(await readFile(file))
      expect(saved.getWorksheet('family_settings')!.getCell('B4').value).toBe(
        'Keep'
      )
      await expect(
        updateFamilyWorkbook((data) => {
          data.relationships[1].divorced = true
        }, file)
      ).rejects.toThrow('divorce')
    })
  })

  test('keeps external edits made while preparing a web save', async () => {
    await withWorkbook(async (file) => {
      await expect(
        updateFamilyWorkbook(async (data) => {
          const external = await decodeWorkbook(await readFile(file))
          external.getWorksheet('persons')!.getCell('B2').value =
            'Sửa trong Excel'
          await writeFile(file, Buffer.from(await external.xlsx.writeBuffer()))
          data.persons[0].full_name = 'Stale web edit'
        }, file)
      ).rejects.toThrow('vừa được sửa')
      expect((await readFamilyWorkbook(file)).persons[0].full_name).toBe(
        'Sửa trong Excel'
      )
    })
  })

  test('refuses open-in-Excel and invalid writes without changing the file', async () => {
    await withWorkbook(async (file) => {
      const marker = join(dirname(file), '~$family.xlsx')
      await writeFile(marker, 'Office owner marker')
      await expect(
        updateFamilyWorkbook((data) => {
          data.persons[0].full_name = 'Blocked'
        }, file)
      ).rejects.toThrow('đóng file')
      await rm(marker)
      await expect(
        updateFamilyWorkbook((data) => {
          data.persons[0].full_name = ''
        }, file)
      ).rejects.toThrow()
      expect((await readFile(file)).equals(sample)).toBe(true)
    })
  })
})
