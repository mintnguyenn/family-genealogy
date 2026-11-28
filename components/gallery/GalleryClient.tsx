'use client'

import { Button } from '@homielab/vui-react/button'
import { Card } from '@homielab/vui-react/card'
import { EmptyState } from '@homielab/vui-react/empty-state'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  UsersIcon
} from '@homielab/vui-react/icons'
import { buttonProps, cx } from '@homielab/vui-react/vui'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { galleryHref } from '@/core/gallery/galleryTags'
import { GalleryItem, Person } from '@/core/types'
import { useGalleryView } from '@/hooks/useGalleryView'
import { useI18n } from '@/lib/i18n/useI18n'
import { writeGalleryView } from '@/utils/galleryView'

import PersonSelector from '../member/PersonSelector'
import UploadModal from '../modal/UploadModal'
import GalleryGrid from './GalleryGrid'
import GalleryViewSwitcher from './GalleryViewSwitcher'

const pageButton = buttonProps({ variant: 'secondary', iconOnly: true })

export default function GalleryClient({
  items: pageItems,
  page,
  pageCount,
  total,
  isAdmin,
  persons,
  memberId,
  photoId,
  pdfUrl
}: {
  items: GalleryItem[]
  page: number
  pageCount: number
  total: number
  isAdmin: boolean
  persons: Person[]
  /** Member the gallery is filtered by (`?member=`), if any. */
  memberId: string | null
  /** Photo to open at first (`?photo=`), if any. */
  photoId: string | null
  pdfUrl: string | null
}) {
  // Hide deleted items right away; the page then loads again by itself.
  const [deletedIds, setDeletedIds] = useState<Set<string>>(() => new Set())
  const items = pageItems.filter((item) => !deletedIds.has(item.id))
  const viewMode = useGalleryView()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null)
  const router = useRouter()
  const [showPdf, setShowPdf] = useState(false)
  const { t } = useI18n()
  const member = memberId ? persons.find((p) => p.id === memberId) : undefined

  const handleUploadSuccess = () => {
    setIsModalOpen(false)
    setEditingItem(null)
  }

  const handleDeleteSuccess = (deletedId: string) => {
    setDeletedIds((prev) => new Set(prev).add(deletedId))
  }

  const handleEdit = (item: GalleryItem) => {
    setEditingItem(item)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setTimeout(() => setEditingItem(null), 300) // clear after animation
  }

  return (
    <>
      <div className='mb-8 flex flex-col items-stretch justify-between gap-4 sm:mb-12 sm:flex-row sm:items-center'>
        <div className='flex items-center gap-3'>
          <div>
            <h1 className='font-display text-title font-semibold text-ink'>
              {t('galleryTitle')}
            </h1>
            <p className='mt-2 text-sm text-ink-muted'>
              {t('galleryDescription')}
            </p>
          </div>
        </div>

        <div className='flex flex-wrap items-center gap-3'>
          {persons.length > 0 && (
            <PersonSelector
              persons={persons}
              selectedId={memberId}
              showAllOption
              label={t('galleryFilterMember')}
              allOptionLabel={t('galleryAllMembers')}
              allOptionIcon={UsersIcon}
              onSelect={(id) => router.push(galleryHref({ member: id }))}
              className='w-full sm:w-64'
            />
          )}
          {/* View switcher */}
          <GalleryViewSwitcher value={viewMode} onChange={writeGalleryView} />

          {isAdmin && (
            <Button
              icon={<PlusIcon className='block size-4' />}
              onClick={() => setIsModalOpen(true)}>
              <span>{t('addImage')}</span>
            </Button>
          )}
        </div>
      </div>

      {pdfUrl && (
        <Card role='none' className='mb-8 *:p-4'>
          <div className='flex flex-wrap items-center gap-3'>
            <Button
              variant='secondary'
              aria-expanded={showPdf}
              aria-controls='gallery-pdf'
              onClick={() => setShowPdf(!showPdf)}>
              {t('galleryPdfTitle')}
            </Button>
            {showPdf && (
              <a
                href={pdfUrl}
                target='_blank'
                rel='noopener'
                {...buttonProps({ variant: 'secondary' })}>
                {t('galleryPdfNewTab')}
              </a>
            )}
          </div>
          <div id='gallery-pdf' hidden={!showPdf}>
            {showPdf && (
              <iframe
                src={pdfUrl}
                title={t('galleryPdfTitle')}
                className='h-[70vh] w-full rounded-lg border border-line'
              />
            )}
          </div>
        </Card>
      )}

      {viewMode && memberId && items.length === 0 ? (
        <Card role='none' className='*:block *:p-0'>
          <div role='status'>
            <EmptyState
              headingLevel={2}
              title={t('galleryFilterEmpty', {
                name: member?.full_name ?? ''
              })}
            />
          </div>
        </Card>
      ) : viewMode ? (
        <GalleryGrid
          items={items}
          isAdmin={isAdmin}
          viewMode={viewMode}
          persons={persons}
          initialPhotoId={photoId}
          onEdit={handleEdit}
          onDeleteSuccess={handleDeleteSuccess}
        />
      ) : (
        // Holds the space until the saved view is known, so no wrong view flashes.
        <div aria-hidden='true' className='min-h-[60vh]' />
      )}

      {pageCount > 1 && (
        <nav
          aria-label={t('galleryPagination')}
          className='mt-10 flex items-center justify-center gap-3'>
          {page > 1 ? (
            <Link
              href={galleryHref({ page: page - 1, member: memberId })}
              aria-label={t('previousPage')}
              title={t('previousPage')}
              {...pageButton}>
              <ChevronLeftIcon className='size-4' aria-hidden='true' />
            </Link>
          ) : (
            <span
              aria-hidden='true'
              aria-disabled='true'
              {...pageButton}
              className={cx(pageButton.className, 'pointer-events-none')}>
              <ChevronLeftIcon className='size-4' aria-hidden='true' />
            </span>
          )}
          <span className='text-sm text-ink-muted'>
            {t('galleryPageStatus', { page, pageCount, total })}
          </span>
          {page < pageCount ? (
            <Link
              href={galleryHref({ page: page + 1, member: memberId })}
              aria-label={t('nextPage')}
              title={t('nextPage')}
              {...pageButton}>
              <ChevronRightIcon className='size-4' aria-hidden='true' />
            </Link>
          ) : (
            <span
              aria-hidden='true'
              aria-disabled='true'
              {...pageButton}
              className={cx(pageButton.className, 'pointer-events-none')}>
              <ChevronRightIcon className='size-4' aria-hidden='true' />
            </span>
          )}
        </nav>
      )}

      <UploadModal
        key={editingItem?.id || 'new'}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleUploadSuccess}
        initialData={editingItem}
        persons={persons}
      />
    </>
  )
}
