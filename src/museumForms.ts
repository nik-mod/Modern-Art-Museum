import { useEffect, useRef, useState } from 'react'

type FormPayloads = {
  forma_request_tickets: { p_email: string; p_visit_date: string; p_admission: string; p_quantity: number }
  forma_subscribe: { p_email: string }
  forma_send_enquiry: { p_email: string; p_name: string; p_topic: string; p_message: string }
}

export const emailLimit = 254
export const formTrapField = 'company_website'
const submissionsPaused = import.meta.env.VITE_FORMA_PUBLIC_DEMO === true
const pausedMessage = 'Online submissions are paused in this public demo.'

export function useMuseumForm() {
  const busy = useRef(false)
  const lastRequest = useRef<{ payload: string; id: string } | null>(null)
  const [ready, setReady] = useState(false)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => setReady(true), [])

  async function submit<Form extends keyof FormPayloads>(form: Form, values: FormPayloads[Form], details: FormData, success: string) {
    if (!ready || busy.current || submissionsPaused) return false

    const url = import.meta.env.VITE_SUPABASE_URL
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
    if (!url || !key) {
      setMessage('Online submissions are currently unavailable.')
      return false
    }

    busy.current = true
    setPending(true)
    setMessage('')
    try {
      let body: FormPayloads[Form] | (FormPayloads[Form] & { p_request_id: string }) = values
      if (form !== 'forma_subscribe') {
        const payload = JSON.stringify([form, values])
        if (lastRequest.current?.payload !== payload) {
          lastRequest.current = { payload, id: crypto.randomUUID() }
        }
        body = { ...values, p_request_id: lastRequest.current.id }
      }

      const headers = new Headers({ apikey: key, 'Content-Type': 'application/json' })
      if (details.get(formTrapField)) headers.set('X-Forma-Honeypot', '1')
      const response = await fetch(`${url}/rest/v1/rpc/${form}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(12000),
        credentials: 'omit',
        redirect: 'error',
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
      })
      if (!response.ok) {
        const error = await response.json().catch(() => null)
        if (response.status === 429) setMessage('Too many submissions. Please wait and try again later.')
        else if (error?.code === 'PGRST202') setMessage('Online submissions are currently unavailable.')
        else if (['22023', '23502', '23514', '22P02'].includes(error?.code)) setMessage('Check your details and try again.')
        else setMessage('We couldn’t save your submission. Please try again.')
        return false
      }

      lastRequest.current = null
      setMessage(success)
      return true
    } catch {
      setMessage('We couldn’t save your submission. Please try again.')
      return false
    } finally {
      busy.current = false
      setPending(false)
    }
  }

  return {
    ready: ready && !submissionsPaused,
    pending,
    message: submissionsPaused ? pausedMessage : message,
    submit,
    clearMessage: () => setMessage(''),
  }
}
