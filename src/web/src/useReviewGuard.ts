// SPDX-License-Identifier: LGPL-3.0-or-later
import { useEffect, useRef } from 'react'

/** How long a review that just arrived does not confirm (change 0-2-1, decision 29). */
export const REVIEW_PAUSE_MS = 500

/**
 * A review is read before it is confirmed. On arriving, the cursor goes to what names it, so a
 * screen reader says it; and confirming does nothing for half a second, so the second click of a
 * double click on the step before, which lands on the button that creates, creates nothing.
 */
export function useReviewGuard<T extends HTMLElement>(onReview: boolean) {
  const named = useRef<T>(null)
  // Until the review is known to have arrived it is too soon: never the other way round.
  const arrived = useRef(Infinity)

  useEffect(() => {
    if (!onReview) {
      arrived.current = Infinity
      return
    }
    // The clock that only goes forward: one the system corrects could leave the button dead.
    arrived.current = performance.now()
    named.current?.focus()
  }, [onReview])

  return { named, isTooSoon: () => !(performance.now() - arrived.current >= REVIEW_PAUSE_MS) }
}
