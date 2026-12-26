export type Project = {
  title: string
  blurb: string
  tags: string[]
  year: string
  icon: 'brain' | 'handshake' | 'book' | 'chart' | 'mountain' | 'shapes'
  href?: string
}

export const projects: Project[] = [
  {
    title: 'Time-to-Listing Predictor',
    blurb:
      'Survival models that estimate how long a new drug takes to reach public formulary listing, built with the UofT research team.',
    tags: ['Python', 'PyTorch', 'Survival analysis'],
    year: '2026',
    icon: 'brain',
  },
  {
    title: 'Blueprint Nonprofit Portal',
    blurb:
      'A volunteer and program management platform built with UW Blueprint for a local nonprofit partner.',
    tags: ['TypeScript', 'React', 'Postgres'],
    year: '2026',
    icon: 'handshake',
  },
  {
    title: 'Open-Source Programming e-Book',
    blurb:
      'Co-authored interactive chapters and runnable exercises for an introductory programming course at the University of Toronto.',
    tags: ['Python', 'Jupyter Book', 'Teaching'],
    year: '2024',
    icon: 'book',
  },
  {
    title: 'Payments Insights Dashboard',
    blurb:
      'Internal tooling from my RBC internships that surfaced transaction anomalies for operations analysts.',
    tags: ['Java', 'Spring', 'Angular'],
    year: '2025',
    icon: 'chart',
  },
  {
    title: 'Ski Club Trip Planner',
    blurb:
      'Sign-ups, bus seating, and rental tracking for the Waterloo Ski and Snowboard Club — no more spreadsheets.',
    tags: ['Next.js', 'Tailwind', 'Neon'],
    year: '2025',
    icon: 'mountain',
  },
  {
    title: 'Combinatorics Playground',
    blurb:
      'Interactive visual proofs for counting problems: drag the pieces and watch the bijection happen.',
    tags: ['D3', 'TypeScript', 'Math'],
    year: '2024',
    icon: 'shapes',
  },
]
