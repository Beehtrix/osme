// SPDX-License-Identifier: LGPL-3.0-or-later
import { Pencil, Plus } from 'lucide-react'
import type { HistoryEntry } from './api'
import { nameOf, t } from './messages'
import { changeText, formatDateTime } from './records'


/**
 * The "Actividad" piece of the interface guide: a timeline with one movement per creation or
 * change, newest first, saying who, when and what. The icons say nothing a reader does not hear
 * in words.
 */
export function Activity({ entries }: { entries: HistoryEntry[] }) {
  return (
    <ol className="activity">
      {entries.map((entry) => (
        <li key={entry.id}>
          <span className={`activity-mark ${entry.action}`} aria-hidden="true">
            {entry.action === 'create' ? <Plus aria-hidden="true" size={15} /> : <Pencil aria-hidden="true" size={14} />}
          </span>
          <div className="activity-body">
            <p className="activity-head">
              <strong>{nameOf({ name: entry.by })}</strong>
              <span className="activity-action">{t(`history.${entry.action}`)}</span>
              <time dateTime={entry.occurredAt}>{formatDateTime(entry.occurredAt)}</time>
            </p>
            {entry.changes.length > 0 && (
              <ul className="activity-changes">
                {entry.changes.map((change) => (
                  <li key={change.field}>{changeText(change, entry.action)}</li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
