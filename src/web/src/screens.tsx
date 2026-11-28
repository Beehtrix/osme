// SPDX-License-Identifier: LGPL-3.0-or-later
import { type FormEvent, useRef, useState } from 'react'
import { api, ApiFailure, type DocumentDescription, type DocumentRecord, type FieldError } from './api'
import { FieldInput, FieldValue } from './fields'
import { Loading } from './loading'
import { describeError, t } from './messages'
import { listPath, newPath, recordPath } from './paths'
import { ScreenHeader } from './shell'
import { type Load, useLoad } from './useLoad'

/** Loading and failure look the same on every screen; only the ready state differs. */
export function Loaded<T>({ load, children }: { load: { state: Load<T>; retry: () => void }; children: (data: T) => React.ReactNode }) {
  const { state, retry } = load
  if (state.status === 'loading') return <Loading />
  if (state.status === 'ready') return children(state.data)
  if (state.error instanceof ApiFailure && state.error.code === 'not_found') return <p role="alert">{t('notFound')}</p>
  if (state.error instanceof ApiFailure && state.error.code === 'forbidden') return <p role="alert">{t('forbidden')}</p>
  return (
    <div role="alert" className="notice">
      <p>{t('loadFailed')}</p>
      <button type="button" onClick={retry}>
        {t('retry')}
      </button>
    </div>
  )
}

interface DocumentScreenProps {
  documentKey: string
  /** The module the document belongs to, shown over the title. */
  eyebrow?: string
}

/** The records of a document. Creating and opening lead to other screens: the list never edits. */
export function ListScreen({ documentKey, eyebrow, canCreate = true }: DocumentScreenProps & { canCreate?: boolean }) {
  const load = useLoad(documentKey, () => Promise.all([api.describe(documentKey), api.list(documentKey)]))

  return (
    <Loaded load={load}>
      {([document, records]) => {
        const columns = document.fields.filter((field) => field.inList)
        return (
          <>
            <ScreenHeader eyebrow={eyebrow} title={document.label}>
              {canCreate && records.length > 0 && (
                <a className="button primary" href={newPath(documentKey)}>
                  {t('create')}
                </a>
              )}
            </ScreenHeader>
            {records.length === 0 ? (
              <div className="notice">
                <p>{t('empty')}</p>
                {canCreate && (
                  <a className="button primary" href={newPath(documentKey)}>
                    {t('createFirst')}
                  </a>
                )}
              </div>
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

export function FormScreen({ documentKey, eyebrow, canCreate = true }: DocumentScreenProps & { canCreate?: boolean }) {
  const load = useLoad(documentKey, () => api.describe(documentKey))
  if (!canCreate) return <p role="alert">{t('forbidden')}</p>
  return <Loaded load={load}>{(document) => <CreateForm document={document} eyebrow={eyebrow} />}</Loaded>
}

function CreateForm({ document, eyebrow }: { document: DocumentDescription; eyebrow?: string }) {
  const fields = document.fields.filter((field) => !field.readOnly)
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((field) => [field.name, field.default ?? ''])),
  )
  const [errors, setErrors] = useState<FieldError[]>([])
  const [problem, setProblem] = useState('')
  const [saving, setSaving] = useState(false)
  // State updates wait for a render; the ref closes the door within the same tick.
  const sending = useRef(false)
  const form = useRef<HTMLFormElement>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (sending.current) return
    sending.current = true
    setSaving(true)
    setErrors([])
    setProblem('')
    try {
      await api.create(document.key, values)
      window.location.hash = listPath(document.key)
    } catch (error) {
      const rejected = error instanceof ApiFailure && error.code === 'validation' ? error.fields : []
      setErrors(rejected)
      setProblem(t(rejected.length > 0 ? 'saveRejected' : 'saveFailed'))
      sending.current = false
      setSaving(false)
      const first = rejected.find((e) => fields.some((field) => field.name === e.field))
      if (first) form.current?.querySelector<HTMLElement>(`[name="${CSS.escape(first.field)}"]`)?.focus()
    }
  }

  const orphans = errors.filter((error) => fields.every((field) => field.name !== error.field))

  return (
    <>
      <ScreenHeader eyebrow={eyebrow} title={t('newTitle', { label: document.label })} />
      <form ref={form} onSubmit={submit} noValidate className="form">
        {problem && (
          <div role="alert" className="form-problem">
            <p>{problem}</p>
            {orphans.map((error) => (
              <p key={error.field}>{describeError(error)}</p>
            ))}
          </div>
        )}
        {fields.map((field) => {
          const error = errors.find((e) => e.field === field.name)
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

export function RecordScreen({ documentKey, id, eyebrow }: DocumentScreenProps & { id: string }) {
  const load = useLoad(`${documentKey}/${id}`, () => Promise.all([api.describe(documentKey), api.get(documentKey, id)]))

  return (
    <Loaded load={load}>
      {([document, record]: [DocumentDescription, DocumentRecord]) => (
        <>
          <ScreenHeader eyebrow={eyebrow} title={document.label}>
            <a className="button" href={listPath(documentKey)}>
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
