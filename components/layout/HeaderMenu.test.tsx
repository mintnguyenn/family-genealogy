import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'

import HeaderMenu from '@/components/layout/HeaderMenu'
import { interpolate } from '@/lib/i18n/interpolate'
import { messages } from '@/lib/i18n/messages'
import { I18nContext } from '@/lib/i18n/useI18n'

describe('HeaderMenu', () => {
  test('the header and phone bar label their menus', () => {
    for (const locale of ['vi', 'en'] as const) {
      const dict = messages[locale]
      const html = renderToStaticMarkup(
        <I18nContext.Provider
          value={{
            locale,
            messages: dict,
            setLocale: () => {},
            t: (key, values) => interpolate(dict[key], values)
          }}>
          <HeaderMenu />
          <HeaderMenu placement='bar' />
        </I18nContext.Provider>
      )
      expect(html).toContain('aria-label="' + dict.menu + '"')
      expect(html).toContain(dict.navMore)
    }
  })
})
