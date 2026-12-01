// SPDX-License-Identifier: LGPL-3.0-or-later
import { CircleCheck, FileText, Info, type LucideIcon, OctagonAlert, TriangleAlert } from 'lucide-react'
import { createElement, type ReactNode, useEffect, useSyncExternalStore } from 'react'
import type { Tone } from './api'

// The pieces every screen is made of (decision 0032). Each one says what matters at a glance:
// what a thing is, in which state it is and what there is to do.

// The icons already fetched, so that the next screen paints them at once instead of the generic one first.
// Every place that shows an icon listens: one that arrives for a place reaches all that name it.
const fetched = new Map<string, LucideIcon>()
const listeners = new Set<() => void>()

function listen(notify: () => void) {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}

function arrived(name: string, icon: LucideIcon) {
  fetched.set(name, icon)
  for (const notify of [...listeners]) notify()
}

/**
 * The icon a document declares, by its name in the icon set. The set is large, so it is fetched
 * apart and only when a document names an icon: the application does not wait for it to start.
 * A name the set does not have, or no name at all, shows the icon of any document, and so does
 * the time the fetch takes: a module can never break a screen with it.
 */
export function DocumentIcon({ name, size = 18 }: { name?: string | null; size?: number }) {
  // What is painted is read from the icons already fetched: a name that changes in the same place
  // finds its icon at once, and so does a place painted while another was fetching the same one.
  const icon = useSyncExternalStore(listen, () => (name ? fetched.get(name) : undefined))

  useEffect(() => {
    if (!name || fetched.has(name)) return
    import('lucide-react/dynamicIconImports')
      // Only a name of the set itself: "constructor" and the like are in every object and are no icons.
      .then((set) => (Object.hasOwn(set.default, name) ? (set.default as Record<string, () => Promise<{ default: LucideIcon }>>)[name]!() : undefined))
      .then((found) => {
        if (found?.default) arrived(name, found.default)
      })
      // Without the icon the screen works the same.
      .catch(() => undefined)
  }, [name])

  // An icon of the set is a component made once, outside any paint; here one is only chosen.
  return createElement(icon ?? FileText, { 'aria-hidden': true, size })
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

/**
 * The first letter of a word as a person reads it: a flag or a letter with a combining accent is
 * one letter, though it is several characters. A browser without `Intl.Segmenter` takes the first
 * whole character instead.
 */
function firstLetter(word: string): string {
  if (typeof Intl.Segmenter === 'function') {
    for (const { segment } of new Intl.Segmenter().segment(word)) return segment
  }
  return [...word][0]!
}

/** The first letters of a name, for where a person is shown small. */
export function Initials({ name }: { name: string }) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => firstLetter(word).toUpperCase())
    .join('')
  return (
    <span className="initials" aria-hidden="true">
      {letters}
    </span>
  )
}
