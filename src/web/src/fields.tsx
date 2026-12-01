// SPDX-License-Identifier: LGPL-3.0-or-later
import type { ReactNode } from 'react'
import type { FieldDescription, RecordValue } from './api'
import { FieldLabel } from './forms'
import { nameOf, t } from './messages'
import { formatDateTime } from './records'
import { type DrawnType, hasControl } from './required'
import { Tag } from './ui'

interface InputProps {
  field: FieldDescription
  value: string
  error?: string
  onChange: (value: string) => void
}

const inputId = (field: FieldDescription) => `field-${field.name}`
const errorId = (field: FieldDescription) => `field-${field.name}-error`

/** What every control shares: the label tied to it, the required mark and the rejection reason. */
function controlProps({ field, value, error, onChange }: InputProps) {
  return {
    id: inputId(field),
    name: field.name,
    value,
    'aria-required': field.required,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId(field) : undefined,
    onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  }
}

function TextInput(props: InputProps) {
  return <input type="text" maxLength={props.field.maxLength ?? undefined} {...controlProps(props)} />
}

function LongTextInput(props: InputProps) {
  return <textarea rows={5} maxLength={props.field.maxLength ?? undefined} {...controlProps(props)} />
}

function OptionInput(props: InputProps) {
  return (
    <select {...controlProps(props)}>
      {!props.field.required && <option value="">{t('noOption')}</option>}
      {props.field.options?.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}

// One control per type that is drawn; which types those are is said in required.ts.
const inputs: Record<DrawnType, (props: InputProps) => ReactNode> = { text: TextInput, long_text: LongTextInput, option: OptionInput }

export function FieldInput(props: InputProps) {
  const { field, error } = props
  if (!hasControl(field)) return null
  const Input = inputs[field.type]

  return (
    <div className="field">
      <FieldLabel htmlFor={inputId(field)} required={field.required}>
        {field.label}
      </FieldLabel>
      <Input {...props} />
      {error && (
        <p className="field-error" id={errorId(field)}>
          {error}
        </p>
      )}
    </div>
  )
}


// The tones that say something; neutral says nothing and is shown as plain text.
const MEANINGS: readonly string[] = ['info', 'success', 'warning', 'danger']

/** A stored value, shown the way its type asks. */
export function FieldValue({ field, value }: { field: FieldDescription; value: RecordValue | undefined }) {
  if (value === null || value === undefined || value === '') return <span className="empty-value">{t('nothing')}</span>
  // An account a field points at: who it is, by name.
  if (typeof value === 'object') return <>{nameOf(value)}</>
  if (typeof value === 'number') return <>{value}</>
  if (field.type === 'datetime') return <time dateTime={value}>{formatDateTime(value)}</time>
  if (field.type === 'option' || field.type === 'state') {
    const option = field.options?.find((candidate) => candidate.value === value)
    // A state is always a tag, also one that means nothing in particular (change 0-3-1, decision 16.11).
    if (field.type === 'state') return <Tag tone={option?.tone && MEANINGS.includes(option.tone) ? option.tone : 'neutral'}>{option?.label ?? value}</Tag>
    // An option says its meaning with colour only when the module declared one.
    // Only a tone the interface knows: the tone becomes a class, and what the server says is not trusted for that.
    if (option?.tone && MEANINGS.includes(option.tone)) return <Tag tone={option.tone}>{option.label}</Tag>
    return <>{option?.label ?? value}</>
  }
  return <>{value}</>
}
