'use client'

import { AppProgressBar } from 'next-nprogress-bar'
import { colors } from '@/lib/colors'

export default function ProgressBar() {
  return (
    <AppProgressBar
      height="3px"
      color={colors.green}
      options={{ showSpinner: false }}
      shallowRouting
    />
  )
}
