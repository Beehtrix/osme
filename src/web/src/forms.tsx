// SPDX-License-Identifier: LGPL-3.0-or-later
import { type FormEvent, type ReactNode, useRef, useState } from 'react'
import { ApiFailure, type FieldError } from './api'
import { describeError, type MessageKey, t } from './messages'
import { brokenPasswordRules } from './password-rules'
import { Notice } from './ui'

interface TextFieldProps {
  name: string
  label: string
  value: string
  onChange: (value: string) => void
  /** Rejections of this field; a field can break several rules at once. */
  errors?: FieldError[]
  /** Said instead of the server's reasons, for what the interface checks by itself. */
  problem?: string
  type?: 'text' | 'password'
  hint?: string
  autoComplete?: string
  readOnly?: boolean
  /** Said next to the label: nothing is asked of a field that can stay empty. */
  optional?: boolean
  maxLength?: number
  /** A control that lives inside the box, at its end, such as the one that shows a password. */
  control?: ReactNode
  /** Extra content tied to the field, such as the list of password rules. */
  children?: ReactNode
  describedBy?: string
}

/** A labelled text box with its hint and its rejection reasons. */
export function TextField(props: TextFieldProps) {
  const { name, label, value, onChange, errors = [], problem, type = 'text', hint, children, describedBy } = props
  const id = `f-${name}`
  const said = problem ? [problem] : errors.map((error) => describeError(error))
  const described = [hint && `${id}-hint`, describedBy, said.length > 0 && `${id}-error`].filter(Boolean).join(' ')

  const input = (
    <input
      id={id}
      name={name}
      type={type}
      value={value}
      readOnly={props.readOnly}
      maxLength={props.maxLength}
      autoComplete={props.autoComplete}
      aria-invalid={said.length > 0 ? true : undefined}
      aria-describedby={described || undefined}
      onChange={(event) => onChange(event.target.value)}
    />
  )

  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {props.optional && <span className="field-required"> ({t('optional')})</span>}
      </label>
      {props.control ? (
        <div className="field-control">
          {input}
          {props.control}
        </div>
      ) : (
        input
      )}
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {children}
      {said.length > 0 && (
        <p className="field-error" id={`${id}-error`}>
          {said.join(' ')}
        </p>
      )}
    </div>
  )
}

const RULES: { key: MessageKey; codes: string[] }[] = [
  { key: 'rule.length', codes: ['too_short', 'too_long'] },
  { key: 'rule.uppercase', codes: ['missing_uppercase'] },
  { key: 'rule.lowercase', codes: ['missing_lowercase'] },
  { key: 'rule.digit', codes: ['missing_digit'] },
  { key: 'rule.symbol', codes: ['missing_symbol'] },
]

const RULE_CODES = RULES.flatMap((rule) => rule.codes)

/** Of the rejections of a password, the ones that are a broken rule (shown in the list) and the rest. */
export function splitPasswordErrors(errors: FieldError[]) {
  return {
    rules: errors.filter((error) => RULE_CODES.includes(error.code)),
    others: errors.filter((error) => !RULE_CODES.includes(error.code)),
  }
}

/**
 * The rules of a password, always in sight and judged while it is typed: a rule is marked as kept
 * as soon as it is. A rule turns red only when the server rejected it on saving, and stays red
 * until what is typed keeps it. The server decides; this only tells in advance.
 */
export function PasswordRules({ id, value, broken }: { id: string; value: string; broken: FieldError[] }) {
  const pending = brokenPasswordRules(value)
  return (
    <ul className="rules" id={id}>
      {RULES.map((rule) => {
        const isKept = value !== '' && !rule.codes.some((code) => pending.includes(code))
        const isBroken = !isKept && broken.some((error) => rule.codes.includes(error.code))
        return (
          <li key={rule.key} className={isKept ? 'kept' : isBroken ? 'broken' : undefined}>
            {isKept && <span className="visually-hidden">{t('ruleKept')}</span>}
            {isBroken && <span className="visually-hidden">{t('ruleBroken')}</span>}
            {t(rule.key)}
          </li>
        )
      })}
    </ul>
  )
}

/** A password box with the rules under it; the broken ones are marked instead of repeated as a sentence. */
export function PasswordField(props: Omit<TextFieldProps, 'type' | 'children' | 'describedBy' | 'problem'> & { visible?: boolean }) {
  const { rules, others } = splitPasswordErrors(props.errors ?? [])
  const rulesId = `f-${props.name}-rules`
  return (
    <TextField
      {...props}
      type={props.visible ? 'text' : 'password'}
      errors={others}
      problem={others.length === 0 && rules.length > 0 ? t('error.password_rules') : undefined}
      describedBy={rulesId}
    >
      <PasswordRules id={rulesId} value={props.value} broken={rules} />
    </TextField>
  )
}

/**
 * The password typed a second time. As soon as it has something, it says whether it matches;
 * empty, it says nothing until saving is tried.
 */
export function RepeatField({ password, ...props }: Omit<TextFieldProps, 'type' | 'children' | 'describedBy' | 'problem'> & { password: string }) {
  const typed = props.value !== ''
  const matches = props.value === password
  return (
    <TextField {...props} type="password" errors={typed ? [] : props.errors} problem={typed && !matches ? t('error.mismatch') : undefined}>
      {typed && matches && (
        <p className="field-ok" role="status">
          {t('passwordsMatch')}
        </p>
      )}
    </TextField>
  )
}

/**
 * Sending a form once: while it travels the button is closed, and a rejection comes back as the
 * fields the server points at plus one sentence for the whole form.
 */
export function useSubmit<T>(
  action: () => Promise<T>,
  onDone: (result: T) => void,
  /** Sentences for rejections that are about the whole form, by code. */
  sentences: Partial<Record<string, MessageKey>> = {},
) {
  const [errors, setErrors] = useState<FieldError[]>([])
  const [problem, setProblem] = useState('')
  const [sending, setSending] = useState(false)
  // State updates wait for a render; the ref closes the door within the same tick.
  const busy = useRef(false)
  const form = useRef<HTMLFormElement>(null)

  /** Stops before sending, with what the interface found by itself. */
  function refuse(found: FieldError[]) {
    setErrors(found)
    setProblem(t('saveRejected'))
    focusFirst(found)
  }

  function focusFirst(found: FieldError[]) {
    const first = found[0]
    if (first) form.current?.querySelector<HTMLElement>(`[name="${CSS.escape(first.field)}"]`)?.focus()
  }

  async function submit(event?: FormEvent) {
    event?.preventDefault()
    if (busy.current) return
    busy.current = true
    setSending(true)
    setErrors([])
    setProblem('')
    try {
      onDone(await action())
    } catch (error) {
      const failure = error instanceof ApiFailure ? error : null
      const rejected = failure?.code === 'validation' ? failure.fields : []
      const sentence = failure && sentences[failure.code]
      setErrors(rejected)
      setProblem(t(sentence ?? (rejected.length > 0 ? 'saveRejected' : 'saveFailed')))
      focusFirst(rejected)
    } finally {
      busy.current = false
      setSending(false)
    }
  }

  const of = (field: string) => errors.filter((error) => error.field === field)
  return { form, errors, of, problem, sending, submit, refuse, setProblem }
}

export function FormProblem({ problem, children }: { problem: string; children?: ReactNode }) {
  if (!problem) return null
  return (
    <Notice tone="danger" role="alert" className="form-problem">
      <p>{problem}</p>
      {children}
    </Notice>
  )
}
