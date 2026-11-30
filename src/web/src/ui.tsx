// SPDX-License-Identifier: LGPL-3.0-or-later
import { CircleCheck, FileText, Info, type LucideIcon, OctagonAlert, TriangleAlert } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import type { Tone } from './api'

// The pieces every screen is made of (decision 0032). Each one says what matters at a glance:
// what a thing is, in which state it is and what there is to do.

// The icons already fetched, so that the next screen paints them at once instead of the generic one first.
const fetched = new Map<string, LucideIcon>()

/**
 * The icon a document declares, by its name in the icon set. The set is large, so it is fetched
 * apart and only when a document names an icon: the application does not wait for it to start.
 * A name the set does not have, or no name at all, shows the icon of any document, and so does
 * the time the fetch takes: a module can never break a screen with it.
 */
export function DocumentIcon({ name, size = 18 }: { name?: string | null; size?: number }) {
  const [found, setFound] = useState<{ name: string; Icon: LucideIcon } | null>(() => {
    const Icon = name ? fetched.get(name) : undefined
    return name && Icon ? { name, Icon } : null
  })

  useEffect(() => {
    if (!name) return
    let current = true
    import('lucide-react/dynamicIconImports')
      // Only a name of the set itself: "constructor" and the like are in every object and are no icons.
      .then((set) => (Object.hasOwn(set.default, name) ? (set.default as Record<string, () => Promise<{ default: LucideIcon }>>)[name]!() : undefined))
      .then((icon) => {
        if (!icon?.default) return
        fetched.set(name, icon.default)
        if (current) setFound({ name, Icon: icon.default })
      })
      // Without the icon the screen works the same.
      .catch(() => undefined)
    return () => {
      current = false
    }
  }, [name])

  const Icon = found && found.name === name ? found.Icon : FileText
  return <Icon aria-hidden="true" size={size} />
}

/**
 * A state in one word, with the colour of what it means. The colour never goes alone: the word
 * says it, and a mark or an icon goes before it.
 */
export function Tag({ tone = 'neutral', icon, children }: { tone?: Tone; icon?: ReactNode; children: ReactNode }) {
  return (
    <span className={`tag ${tone}`}>
      {icon ?? <span className="dot" aria-hidden="true" />}
      {children}
    </span>
  )
}

const NOTICE_ICONS = { neutral: Info, info: Info, success: CircleCheck, warning: TriangleAlert, danger: OctagonAlert }

interface NoticeProps {
  tone?: Tone
  /** `alert` for what went wrong, `status` for what was done; nothing for what is only said. */
  role?: 'alert' | 'status'
  className?: string
  children: ReactNode
}

/** Something said to the person above the content: what was done, what to watch or what failed. */
export function Notice({ tone = 'info', role, className, children }: NoticeProps) {
  const Icon = NOTICE_ICONS[tone]
  return (
    <div role={role} className={`notice ${tone}${className ? ` ${className}` : ''}`}>
      <Icon aria-hidden="true" size={18} />
      <div className="notice-body">{children}</div>
    </div>
  )
}

/**
 * What a screen says when it has nothing else to show: it could not load, is not there or is not
 * allowed. Centred in the content, without a band (decided 2026-11-30, change 0-2-5).
 */
export function ScreenMessage({ tone, role, children }: { tone: Tone; role?: 'alert' | 'status'; children: ReactNode }) {
  const Icon = NOTICE_ICONS[tone]
  return (
    <div role={role} className={`screen-message ${tone}`}>
      <span className="screen-message-icon" aria-hidden="true">
        <Icon size={26} />
      </span>
      {children}
    </div>
  )
}

/** Where a list would be when it has nothing yet: what is missing and the way to start. */
export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="empty panel">
      <span className="empty-icon" aria-hidden="true">
        {icon}
      </span>
      <p className="empty-title">{title}</p>
      {children}
    </div>
  )
}

/** The first letters of a name, for where a person is shown small. */
export function Initials({ name }: { name: string }) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => [...word][0]!.toUpperCase())
    .join('')
  return (
    <span className="initials" aria-hidden="true">
      {letters}
    </span>
  )
}
