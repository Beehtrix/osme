// SPDX-License-Identifier: LGPL-3.0-or-later
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { FieldInput, FieldValue } from './fields'
import { DocumentIcon, Initials } from './ui'
import { request } from './test-helpers'

const [subject, notes, kind, createdAt] = request.fields

test('a text field is a labelled text box that can be filled from the keyboard', async () => {
  const onChange = vi.fn()
  render(<FieldInput field={subject} value="" onChange={onChange} />)

  await userEvent.tab()
  await userEvent.keyboard('a')

  const input = screen.getByLabelText(/Subject/)
  expect(input).toHaveFocus()
  expect(input).toHaveAttribute('type', 'text')
  expect(input).toHaveAttribute('maxlength', '50')
  expect(input).toBeRequired()
  expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true')
  expect(screen.queryByText(/obligatorio/)).not.toBeInTheDocument()
  expect(onChange).toHaveBeenCalledWith('a')
})

test('a long text field is a labelled multi-line box, not marked when optional', async () => {
  const onChange = vi.fn()
  render(<FieldInput field={notes} value="" onChange={onChange} />)

  await userEvent.tab()
  await userEvent.keyboard('b')

  const input = screen.getByLabelText('Notes')
  expect(input.tagName).toBe('TEXTAREA')
  expect(input).toHaveFocus()
  expect(input).not.toBeRequired()
  expect(onChange).toHaveBeenCalledWith('b')
})

test('an option field is a labelled list of its options, chosen from the keyboard', async () => {
  const onChange = vi.fn()
  render(<FieldInput field={kind} value="one" onChange={onChange} />)

  await userEvent.tab()
  await userEvent.selectOptions(screen.getByLabelText(/Kind/), 'Second kind')

  expect(screen.getByLabelText(/Kind/)).toHaveFocus()
  expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['First kind', 'Second kind'])
  expect(onChange).toHaveBeenCalledWith('two')
})

test('an optional option field can be left without choosing', () => {
  render(<FieldInput field={{ ...kind, required: false }} value="" onChange={() => {}} />)

  expect(screen.getAllByRole('option')).toHaveLength(3)
})

test('a rejection reason is tied to its control', () => {
  render(<FieldInput field={subject} value="" error="Este dato es obligatorio." onChange={() => {}} />)

  const input = screen.getByLabelText(/Subject/)
  expect(input).toBeInvalid()
  expect(input).toHaveAccessibleDescription('Este dato es obligatorio.')
})

test('a read-only date and time field has no control and is shown as a date', () => {
  const { container } = render(<FieldInput field={createdAt} value="" onChange={() => {}} />)
  expect(container).toBeEmptyDOMElement()

  render(<FieldValue field={createdAt} value="2026-11-27T15:30:00Z" />)
  expect(screen.getByText(/2026/)).toHaveAttribute('datetime', '2026-11-27T15:30:00Z')
})

test('an option value is shown with its label, and a missing value as a dash', () => {
  render(<FieldValue field={kind} value="two" />)
  render(<FieldValue field={notes} value={null} />)

  expect(screen.getByText('Second kind')).toBeInTheDocument()
  expect(screen.getByText('—')).toBeInTheDocument()
})

test('an option with a declared meaning is shown as a tag of its tone, with its word; one without stays plain text', () => {
  const state = {
    ...kind,
    options: [
      { value: 'one', label: 'First kind', tone: 'danger' as const },
      { value: 'two', label: 'Second kind', tone: 'neutral' as const },
    ],
  }
  const first = render(<FieldValue field={state} value="one" />)

  const tag = screen.getByText('First kind')
  expect(tag).toHaveClass('tag', 'danger')
  // The colour never says it alone: a mark goes before the word, and it is not read out.
  expect(tag.querySelector('.dot')).toHaveAttribute('aria-hidden', 'true')
  first.unmount()

  render(<FieldValue field={state} value="two" />)
  expect(screen.getByText('Second kind')).not.toHaveClass('tag')

  render(<FieldValue field={kind} value="one" />)
  expect(document.querySelector('.tag')).toBeNull()
})

test('a document without an icon, or with one the set does not have, carries the generic one; a declared one that exists replaces it', async () => {
  const none = render(<DocumentIcon />)
  expect(none.container.querySelector('svg')).toHaveClass('lucide-file-text')
  expect(none.container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  none.unmount()

  const declared = render(<DocumentIcon name="ticket" />)
  await waitFor(() => expect(declared.container.querySelector('svg')).toHaveClass('lucide-ticket'))
  declared.unmount()

  // A name the set lacks, and names every object answers to without being icons: the search has
  // run by the time the set itself has been fetched, and the generic icon stays.
  for (const name of ['no-such-icon-in-the-set', 'constructor', 'toString', 'valueOf', '__proto__', '']) {
    const unknown = render(<DocumentIcon name={name} />)
    await act(async () => {
      await import('lucide-react/dynamicIconImports')
      await new Promise((done) => setTimeout(done))
    })
    expect(unknown.container.querySelector('svg')).toHaveClass('lucide-file-text')
    unknown.unmount()
  }

  // Once fetched, an icon is there from the first paint: no generic one in between.
  const again = render(<DocumentIcon name="ticket" />)
  expect(again.container.querySelector('svg')).toHaveClass('lucide-ticket')
})

test('a name every object answers to is never called as if it were an icon of the set', async () => {
  // Something that would answer like an icon if the search went up to what every object inherits.
  const inherited = vi.fn(() => Promise.resolve({ default: () => <svg className="inherited" /> }))
  Object.defineProperty(Object.prototype, 'inherited-icon', { value: inherited, configurable: true })
  try {
    const { container } = render(<DocumentIcon name="inherited-icon" />)
    await act(async () => {
      await import('lucide-react/dynamicIconImports')
      await new Promise((done) => setTimeout(done))
    })

    expect(inherited).not.toHaveBeenCalled()
    expect(container.querySelector('svg')).toHaveClass('lucide-file-text')
  } finally {
    delete (Object.prototype as Record<string, unknown>)['inherited-icon']
  }
})

test('an icon already fetched is painted at once when the name changes in the same place', async () => {
  for (const name of ['ticket', 'users']) {
    const first = render(<DocumentIcon name={name} />)
    await waitFor(() => expect(first.container.querySelector('svg')).toHaveClass(`lucide-${name}`))
    first.unmount()
  }

  const { container, rerender } = render(<DocumentIcon name="ticket" />)
  expect(container.querySelector('svg')).toHaveClass('lucide-ticket')
  rerender(<DocumentIcon name="users" />)
  // In the same paint: no generic icon in between.
  expect(container.querySelector('svg')).toHaveClass('lucide-users')
})

test('a tone the interface does not know is not painted: the option stays plain text', () => {
  const state = { ...kind, options: [{ value: 'one', label: 'First kind', tone: 'danger sidebar' as never }] }
  render(<FieldValue field={state} value="one" />)

  expect(screen.getByText('First kind')).not.toHaveClass('tag')
  expect(document.querySelector('.tag')).toBeNull()
})

test('the initials are whole characters, also outside the basic plane', () => {
  const { container } = render(<Initials name="😀mile zola" />)

  expect(container).toHaveTextContent(/^😀Z$/u)
})

test('the initials are whole letters as a person reads them: a flag or a letter with a combining accent is not split', () => {
  const flag = render(<Initials name={'\u{1F1F2}\u{1F1FD}exico lindo'} />)
  expect(flag.container.textContent).toBe('\u{1F1F2}\u{1F1FD}L')
  flag.unmount()

  // "e" followed by a combining acute accent: one letter in sight, two code points.
  const accent = render(<Initials name={'émile zola'} />)
  expect(accent.container.textContent).toBe('ÉZ')
})

test('a browser that cannot tell letters apart still gets initials: the first whole character of each word', () => {
  const segmenter = Object.getOwnPropertyDescriptor(Intl, 'Segmenter')!
  Object.defineProperty(Intl, 'Segmenter', { value: undefined, configurable: true, writable: true })
  try {
    const { container } = render(<Initials name="😀mile zola" />)

    expect(container.textContent).toBe('😀Z')
  } finally {
    Object.defineProperty(Intl, 'Segmenter', segmenter)
  }
})
