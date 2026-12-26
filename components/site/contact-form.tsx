'use client'

import { useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'

const CONTACT_EMAIL = 'hello@kyrama.dev'
const MESSAGE_MIN = 10
const MESSAGE_MAX = 2000

const fieldClass =
  'w-full rounded-xl border border-sky/30 bg-navy/60 px-4 py-3 text-base text-cloud placeholder:text-cloud/40 transition-colors focus-visible:border-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky/40'

export function ContactForm() {
  const [error, setError] = useState<string | null>(null)
  const [opened, setOpened] = useState(false)
  const [length, setLength] = useState(0)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const subject = String(data.get('subject') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()

    if (!name || !email || !subject) {
      setError('Please fill in every field.')
      return
    }
    if (message.length < MESSAGE_MIN || message.length > MESSAGE_MAX) {
      setError(`Messages need ${MESSAGE_MIN}\u2013${MESSAGE_MAX.toLocaleString()} characters.`)
      return
    }

    setError(null)
    const body = `${message}\n\n\u2014 ${name} (${email})`
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setOpened(true)
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-5 rounded-3xl border border-sky/25 bg-ink/30 p-6 shadow-[0_0_60px_-20px] shadow-sky/40 md:p-8"
    >
      <div className="flex flex-col gap-1">
        <h3 className="font-display text-3xl font-black uppercase leading-none text-cloud">Send a message</h3>
        <p className="text-sm leading-relaxed text-cloud/70">
          All fields are required. Your details are only used to reply to you.
        </p>
      </div>

      <div className="flex flex-col gap-5 md:flex-row">
        <label className="flex flex-1 flex-col gap-2 text-sm font-medium">
          Name
          <input name="name" type="text" required autoComplete="name" maxLength={100} placeholder="Your name" className={fieldClass} />
        </label>
        <label className="flex flex-1 flex-col gap-2 text-sm font-medium">
          Email
          <input name="email" type="email" required autoComplete="email" maxLength={200} placeholder="you@example.com" className={fieldClass} />
        </label>
      </div>

      <label className="flex flex-col gap-2 text-sm font-medium">
        Subject
        <input name="subject" type="text" required maxLength={150} placeholder="What's this about?" className={fieldClass} />
      </label>

      <label className="flex flex-col gap-2 text-sm font-medium">
        Message
        <textarea
          name="message"
          required
          rows={6}
          maxLength={MESSAGE_MAX}
          placeholder="Tell me about an opportunity, a project, or just say hi!"
          onChange={(e) => setLength(e.target.value.length)}
          className={`${fieldClass} resize-y`}
        />
        <span className="text-xs font-normal text-cloud/60">
          {length.toLocaleString()} / {MESSAGE_MAX.toLocaleString()} characters
        </span>
      </label>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p role="status" aria-live="polite" className={`text-sm ${error ? 'text-pink' : 'text-sky'}`}>
          {error ?? (opened ? 'Your email app should open with the message ready to send.' : '')}
        </p>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-sky px-6 py-3 font-medium text-navy transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky md:self-auto"
        >
          <Send className="size-4" aria-hidden="true" />
          Send message
        </button>
      </div>
    </form>
  )
}
