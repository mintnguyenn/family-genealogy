'use client'

import { useAppConfig } from '@/lib/data/AppConfigProvider'

export function useUser() {
  return useAppConfig().session
}
