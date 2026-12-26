import { ArrowUpRight, Mail, MapPin } from 'lucide-react'
import { ContactForm } from './contact-form'

const LINKS = [
  { label: 'email', href: 'mailto:hello@kyrama.dev' },
  { label: 'linkedin', href: 'https://www.linkedin.com/' },
  { label: 'github', href: 'https://github.com/' },
]

export function Footer() {
  return (
    <footer className="bg-navy px-6 py-20 text-cloud md:px-28 md:py-28">
      <div className="mx-auto flex max-w-6xl flex-col">
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="flex scroll-mt-24 flex-col gap-12 lg:flex-row lg:items-start"
        >
          <div className="flex flex-col gap-6 lg:w-5/12 lg:pt-6">
            <h2
              id="contact-heading"
              className="text-balance font-display text-5xl font-black uppercase leading-none text-sky md:text-6xl"
            >
              {"Nice meeting you. Let's talk."}
            </h2>
            <p className="max-w-md text-pretty text-lg leading-relaxed">
              Whether it&apos;s an internship, a research collaboration, or a good conversation about ML, feel free
              to send me a message.
            </p>
            <ul className="flex flex-col gap-3 text-base">
              <li className="flex items-center gap-3">
                <MapPin className="size-5 text-pink" aria-hidden="true" />
                Waterloo, Ontario
              </li>
              <li className="flex items-center gap-3">
                <Mail className="size-5 text-pink" aria-hidden="true" />
                <a href="mailto:hello@kyrama.dev" className="underline-offset-4 hover:underline">
                  hello@kyrama.dev
                </a>
              </li>
            </ul>
            <ul className="flex flex-wrap gap-3">
              {LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target={link.href.startsWith('http') ? '_blank' : undefined}
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-sky/50 px-5 py-2.5 text-lg transition-colors hover:bg-sky hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky"
                  >
                    {link.label}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:flex-1">
            <ContactForm />
          </div>
        </section>
      </div>
      <p className="mx-auto mt-20 max-w-6xl text-sm text-sky">{'\u00A9'} 2026 kyra ma</p>
    </footer>
  )
}
