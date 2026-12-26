export type ResumeItem = {
  title: string
  org: string
  when: string
  detail: string
}

export type ResumeBranch = {
  key: 'experience' | 'education' | 'achievements'
  label: string
  path: string
  items: ResumeItem[]
}

export const branches: ResumeBranch[] = [
  {
    key: 'experience',
    label: 'Experience',
    path: 'root.left',
    items: [
      {
        title: 'ML Researcher',
        org: 'University of Toronto',
        when: 'now',
        detail: 'Research project team using machine learning to predict pharmaceutical time-to-listing.',
      },
      {
        title: 'Developer',
        org: 'UW Blueprint',
        when: 'now',
        detail: 'Designing and building software for nonprofits with the Blueprint design team.',
      },
      {
        title: 'Software Engineer Intern',
        org: 'RBC',
        when: '2 summers',
        detail: 'Two consecutive internships shipping internal tooling for operations teams.',
      },
      {
        title: 'Research Assistant',
        org: 'University of Toronto',
        when: 'prev',
        detail: 'Co-authored an open-source programming e-book for an intro CS course.',
      },
    ],
  },
  {
    key: 'education',
    label: 'Education',
    path: 'root.right.left',
    items: [
      {
        title: 'BCS, Computer Science',
        org: 'University of Waterloo',
        when: 'in progress',
        detail: 'Focus on artificial intelligence and machine learning.',
      },
      {
        title: 'Math on the side',
        org: 'Waterloo',
        when: 'always',
        detail: 'Statistics, combinatorics, and a soft spot for a clean proof.',
      },
    ],
  },
  {
    key: 'achievements',
    label: 'Achievements',
    path: 'root.right.right',
    items: [
      {
        title: 'Published co-author',
        org: 'Open-source e-book',
        when: 'UofT',
        detail: 'Interactive chapters and runnable exercises used by intro programming students.',
      },
      {
        title: 'Return offer',
        org: 'RBC',
        when: 'x2',
        detail: 'Invited back for a second consecutive summer on the engineering team.',
      },
      {
        title: 'Events Executive',
        org: 'Waterloo Ski & Snowboard Club',
        when: 'now',
        detail: 'Planning trips and socials for one of the biggest clubs on campus.',
      },
    ],
  },
]

export const skillRows: { label: string; skills: string[] }[] = [
  { label: 'languages', skills: ['Python', 'TypeScript', 'Java', 'C++', 'SQL', 'R'] },
  { label: 'ml & data', skills: ['PyTorch', 'scikit-learn', 'pandas', 'NumPy', 'Jupyter', 'Survival analysis'] },
  { label: 'web', skills: ['React', 'Next.js', 'Node.js', 'Tailwind', 'Postgres', 'Spring'] },
  { label: 'tools', skills: ['Git', 'Docker', 'Linux', 'Figma', 'LaTeX', 'AWS'] },
]
