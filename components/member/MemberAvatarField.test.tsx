import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'

import MemberAvatarField from '@/components/member/MemberAvatarField'
import { interpolate } from '@/lib/i18n/interpolate'
import { messages } from '@/lib/i18n/messages'
import { I18nContext } from '@/lib/i18n/useI18n'

const noop = () => {}

const render = (avatarPreview: string | null) =>
  renderToStaticMarkup(
    <I18nContext.Provider
      value={{
        locale: 'vi',
        messages: messages.vi,
        setLocale: noop,
        t: (key, values) => interpolate(messages.vi[key], values)
      }}>
      <MemberAvatarField
        avatarPreview={avatarPreview}
        gender='male'
        fullName='An'
        processingAvatar={false}
        onProcessingChange={noop}
        onFileSelected={noop}
        onRemove={noop}
        onError={noop}
      />
    </I18nContext.Provider>
  )

describe('the photo in the member form', () => {
  test('unsafe images show the placeholder', () => {
    expect(render('https://example.com/a.jpg')).not.toContain('<img')
  })

  test('a stored path loads directly from the server', () => {
    expect(render('p1_an.jpg')).toContain('src="/uploads/avatars/p1_an.jpg"')
  })

  test('a photo just chosen shows immediately', () => {
    expect(render('blob:x')).toContain('src="blob:x"')
  })
})
