'use client'

export type NavTheme = 'pink' | 'space' | 'sky' | 'soil' | 'stone' | 'footer'

export const themeColor: Record<NavTheme, string> = {
  pink: 'var(--raspberry)',
  space: 'var(--pink)',
  sky: 'var(--navy)',
  soil: 'var(--pink)',
  stone: 'var(--cream)',
  footer: 'var(--sky)',
}

export const themeBackdrop: Record<NavTheme, string> = {
  pink: 'color-mix(in oklab, var(--pink) 82%, transparent)',
  space: 'rgba(0,0,0,0.72)',
  sky: 'color-mix(in oklab, var(--sky) 82%, transparent)',
  soil: 'color-mix(in oklab, var(--soil) 85%, transparent)',
  stone: 'color-mix(in oklab, var(--slate) 85%, transparent)',
  footer: 'color-mix(in oklab, var(--navy) 85%, transparent)',
}

type NavProps = {
  theme: NavTheme
  solid: boolean
  onAbout: () => void
  onProjects: () => void
  onResume: () => void
  onTop: () => void
}

export function Nav({ theme, solid, onAbout, onProjects, onResume, onTop }: NavProps) {
  const linkClass =
    'rounded-sm transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current'

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 transition-[color,background-color,box-shadow,backdrop-filter] duration-500"
      style={{
        color: themeColor[theme],
        background: solid ? themeBackdrop[theme] : 'transparent',
        backdropFilter: solid ? 'blur(10px)' : 'none',
        WebkitBackdropFilter: solid ? 'blur(10px)' : 'none',
        boxShadow: solid ? '0 1px 0 color-mix(in oklab, currentColor 18%, transparent)' : 'none',
      }}
    >
      <nav
        aria-label="Main"
        className="flex items-center justify-between gap-4 px-5 py-5 text-sm md:px-14 md:py-8 md:text-lg"
      >
        <button type="button" onClick={onTop} className={`${linkClass} shrink-0`}>
          kyra ma
        </button>
        <ul className="flex items-center gap-3 sm:gap-8 md:gap-16 lg:gap-24">
          <li>
            <button type="button" onClick={onAbout} className={linkClass}>
              about
            </button>
          </li>
          <li>
            <button type="button" onClick={onProjects} className={linkClass}>
              projects
            </button>
          </li>
          <li>
            <button type="button" onClick={onResume} className={linkClass}>
              resume
            </button>
          </li>
          <li>
            <a href="#offline" className={linkClass}>
              offline
            </a>
          </li>
          <li>
            <a href="#contact" className={linkClass}>
              contact
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
