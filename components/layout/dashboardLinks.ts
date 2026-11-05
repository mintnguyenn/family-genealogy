import type { IconProps } from '@homielab/vui-react/icon'
import {
  BookOpenIcon,
  CalendarDaysIcon,
  ChartNoAxesColumnIcon,
  DatabaseIcon,
  GitMergeIcon,
  ImageIcon,
  LayoutDashboardIcon,
  ListOrderedIcon,
  NetworkIcon,
  ScrollTextIcon
} from '@homielab/vui-react/icons'
import type { ComponentType } from 'react'

import type { TranslationKey } from '@/lib/i18n/messages'

export interface DashboardLink {
  href: string
  icon: ComponentType<IconProps>
  labelKey: TranslationKey
}

/** Account menu, for every member. */
export const MENU_LINKS: DashboardLink[] = [
  { href: '/dashboard', icon: LayoutDashboardIcon, labelKey: 'dashboard' },
  { href: '/dashboard/members', icon: NetworkIcon, labelKey: 'familyTree' },
  {
    href: '/dashboard/family',
    icon: ScrollTextIcon,
    labelKey: 'familyIntroTitle'
  },
  {
    href: '/dashboard/lineage/book',
    icon: BookOpenIcon,
    labelKey: 'lineageBookTitle'
  },
  { href: '/dashboard/kinship', icon: GitMergeIcon, labelKey: 'kinship' },
  {
    href: '/dashboard/stats',
    icon: ChartNoAxesColumnIcon,
    labelKey: 'statistics'
  }
]

export const ADMIN_LINKS: DashboardLink[] = [
  {
    href: '/dashboard/lineage',
    icon: ListOrderedIcon,
    labelKey: 'lineageOrder'
  },
  { href: '/dashboard/data', icon: DatabaseIcon, labelKey: 'backupRestore' }
]

/** Pages the search offers: the menu plus the ones reached from the dashboard. */
export const SEARCH_LINKS: DashboardLink[] = [
  ...MENU_LINKS,
  {
    href: '/dashboard/events',
    icon: CalendarDaysIcon,
    labelKey: 'eventsTitle'
  },
  { href: '/dashboard/gallery', icon: ImageIcon, labelKey: 'galleryTitle' }
]
