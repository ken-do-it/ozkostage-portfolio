import type { ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCalendarDays,
  faClock,
  faLocationDot,
  faMasksTheater,
  faTicket,
} from '@fortawesome/free-solid-svg-icons'

type MetaIcon = 'company' | 'venue' | 'date' | 'duration' | 'price'

const ICONS = {
  company: faMasksTheater,
  venue: faLocationDot,
  date: faCalendarDays,
  duration: faClock,
  price: faTicket,
} satisfies Record<MetaIcon, typeof faLocationDot>

type Props = {
  icon: MetaIcon
  children: ReactNode
  className?: string
  color?: string
}

export default function ProductionMetaItem({ icon, children, className = '', color }: Props) {
  return (
    <div className={`flex min-w-0 items-center gap-1.5 ${className}`} style={{ color }}>
      <FontAwesomeIcon
        icon={ICONS[icon]}
        aria-hidden="true"
        className="w-3.5 flex-none opacity-75"
      />
      <div className="min-w-0">{children}</div>
    </div>
  )
}
