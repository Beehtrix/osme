// SPDX-License-Identifier: LGPL-3.0-or-later
import { ArrowLeft, Plus } from 'lucide-react'
import { type FormEvent, useRef, useState } from 'react'
import { api, ApiFailure, type DocumentDescription, type DocumentRecord, type FieldError } from './api'
import { FieldInput, FieldValue } from './fields'
import { Loading } from './loading'
import { describeError, t } from './messages'
import { listPath, newPath, recordPath } from './paths'
import { focusField, hasControl, holdBack, standing, standingProblem } from './required'
import { ScreenHeader } from './shell'
import { DocumentIcon, EmptyState, Notice, ScreenMessage } from './ui'
import { type Load, useLoad } from './useLoad'

/** Loading and failure look the same on every screen; only the ready state differs. */
export function Loaded<T>({ load, children }: { load: { state: Load<T>; retry: () => void }; children: (data: T) => React.ReactNode }) {
  const { state, retry } = load
  if (state.status === 'loading') return <Loading />
  if (state.status === 'ready') return children(state.data)
  if (state.error instanceof ApiFailure && state.error.code === 'not_found') return <ScreenMessage tone="warning" role="alert"><p>{t('notFound')}</p></ScreenMessage>
  if (state.error instanceof ApiFailure && state.error.code === 'forbidden') return <ScreenMessage tone="warning" role="alert"><p>{t('forbidden')}</p></ScreenMessage>
  return (
    <ScreenMessage tone="danger" role="alert">
      <p>{t('loadFailed')}</p>
      <button type="button" onClick={retry}>
        {t('retry')}
      </button>
    </ScreenMessage>
  )
}

interface DocumentScreenProps {
  documentKey: string
}

/** The records of a document. Creating and opening lead to other screens: the list never edits. */
export function ListScreen({ documentKey, canCreate = true }: DocumentScreenProps & { canCreate?: boolean }) {
  const load = useLoad(documentKey, () => Promise.all([api.describe(documentKey), api.list(documentKey)]))

  return (
    <Loaded load={load}>
      {([document, records]) => {
        const columns = document.fields.filter((field) => field.inList)
        return (
          <>
            <ScreenHeader
              icon={<DocumentIcon name={document.icon} size={22} />}
              title={document.pluralLabel ?? document.label}
              lead={document.description ?? undefined}
            >
              {canCreate && records.length > 0 && (
                <a className="button primary" href={newPath(documentKey)}>
                  <Plus aria-hidden="true" size={17} />
                  {t('create')}
                </a>
              )}
            </ScreenHeader>
            {records.length === 0 ? (
              <EmptyState icon={<DocumentIcon name={document.icon} size={26} />} title={t('empty')}>
                {canCreate && (
                  <a className="button primary" href={newPath(documentKey)}>
                    <Plus aria-hidden="true" size={17} />
                    {t('createFirst')}
                  </a>
                )}
              </EmptyState>
            ) : (
              <div className="panel table-scroll">
                <table>
                  <thead>
                    <tr>
                      {columns.map((field) => (
                        <th key={field.name} scope="col">
                          {field.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((record) => (
                      <tr key={record.id}>
                        {columns.map((field, index) => (
                          <td key={field.name}>
                            {index === 0 ? (
                              <a href={recordPath(documentKey, record.id)}>
                                <FieldValue field={field} value={record[field.name]} />
                              </a>
                            ) : (
                              <FieldValue field={field} value={record[field.name]} />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )
      }}
    </Loaded>
  )
}

export function FormScreen({ documentKey, canCreate = true }: DocumentScreenProps & { canCreate?: boolean }) {
  const load = useLoad(documentKey, () => api.describe(documentKey))
  if (!canCreate) return <ScreenMessage tone="warning" role="alert"><p>{t('forbidden')}</p></ScreenMessage>
  return <Loaded load={load}>{(document) => <CreateForm document={document} />}</Loaded>
}

/** A required list offers no empty option, so the browser shows its first one: that is its value from the start. */
const shownAtFirst = (field: DocumentDescription['fields'][number]) =>
  field.type === 'option' && field.required ? (field.options?.[0]?.value ?? '') : ''

function CreateForm({ document }: { document: DocumentDescription }) {
  const fields = document.fields.filter((field) => !field.readOnly)
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((field) => [field.name, field.default ?? shownAtFirst(field)])),
  )
  // Only what has a control can be asked for, and only there can a rejection be said under its field.
  const drawn = fields.filter(hasControl)
  const [errors, setErrors] = useState<FieldError[]>([])
  const [problem, setProblem] = useState('')
  const [saving, setSaving] = useState(false)
  // State updates wait for a render; the ref closes the door within the same tick.
  const sending = useRef(false)
  const form = useRef<HTMLFormElement>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (sending.current) return
    const required = drawn.filter((field) => field.required).map((field) => field.name)
    if (holdBack(form.current, required, values, { setErrors, setProblem })) return
    sending.current = true
    setSaving(true)
    setErrors([])
    setProblem('')
    try {
      await api.create(document.key, values)
      window.location.assign(listPath(document.key))
    } catch (error) {
      const rejected = error instanceof ApiFailure && error.code === 'validation' ? error.fields : []
      setErrors(rejected)
      setProblem(t(rejected.length > 0 ? 'saveRejected' : 'saveFailed'))
      sending.current = false
      setSaving(false)
      const first = rejected.find((e) => drawn.some((field) => field.name === e.field))
      if (first) focusField(form.current, first.field)
    }
  }

  const orphans = errors.filter((error) => drawn.every((field) => field.name !== error.field))
  const said = standingProblem(problem, errors, values)

  return (
    <>
      <ScreenHeader icon={<DocumentIcon name={document.icon} size={22} />} title={t('newTitle', { label: document.label })} />
      <form ref={form} onSubmit={submit} noValidate className="form boxed">
        {said && (
          <Notice tone="danger" role="alert" className="form-problem">
            <p>{said}</p>
            {orphans.map((error) => {
              const field = fields.find((known) => known.name === error.field)
              const reason = describeError(error, field)
              return <p key={error.field}>{field ? t('errorOfField', { label: field.label, reason }) : reason}</p>
            })}
          </Notice>
        )}
        {fields.map((field) => {
          const error = standing(errors, values[field.name] ?? '').find((e) => e.field === field.name)
          return (
            <FieldInput
              key={field.name}
              field={field}
              value={values[field.name] ?? ''}
              error={error && describeError(error, field)}
              onChange={(value) => setValues((current) => ({ ...current, [field.name]: value }))}
            />
          )
        })}
        <div className="form-actions">
          <button type="submit" className="primary" disabled={saving}>
            {t(saving ? 'saving' : 'save')}
          </button>
          <a className="button" href={listPath(document.key)}>
            {t('cancel')}
          </a>
        </div>
      </form>
    </>
  )
}

export function RecordScreen({ documentKey, id }: DocumentScreenProps & { id: string }) {
  const load = useLoad(`${documentKey}/${id}`, () => Promise.all([api.describe(documentKey), api.get(documentKey, id)]))

  return (
    <Loaded load={load}>
      {([document, record]: [DocumentDescription, DocumentRecord]) => (
        <>
          <ScreenHeader icon={<DocumentIcon name={document.icon} size={22} />} title={document.label}>
            <a className="button" href={listPath(documentKey)}>
              <ArrowLeft aria-hidden="true" size={17} />
              {t('backToList')}
            </a>
          </ScreenHeader>
          <dl className="record panel">
            {document.fields.map((field) => (
              <div key={field.name}>
                <dt>{field.label}</dt>
                <dd className={field.type === 'long_text' ? 'long-text' : undefined}>
                  <FieldValue field={field} value={record[field.name]} />
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Loaded>
  )
}
