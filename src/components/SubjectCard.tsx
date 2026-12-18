import { ArrowUpRight, LockKeyhole, Monitor, ShieldCheck, Sigma } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { SubjectIcon } from '../domain/types'

export interface SubjectCardProps {
  title: string
  description: string
  href?: string
  available: boolean
  icon: SubjectIcon
}

const iconFor = { ict: Monitor, infsec: ShieldCheck, calculus: Sigma }

export function SubjectCard({ title, description, href, available, icon }: SubjectCardProps) {
  const Icon = iconFor[icon]
  const content = (
    <>
      <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${available ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
        <Icon size={23} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold">{title}</span>
        <span className="mt-1 block text-sm leading-6 text-[var(--muted)]">{description}</span>
      </span>
      {available ? <ArrowUpRight size={19} className="shrink-0 text-blue-600 dark:text-blue-300" aria-hidden="true" /> : (
        <span className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-full border border-[var(--line)] px-2.5 text-xs font-medium text-[var(--muted)]">
          <LockKeyhole size={13} aria-hidden="true" /> Скоро
        </span>
      )}
    </>
  )
  const classes = `surface flex min-h-[122px] items-center gap-4 rounded-2xl p-5 text-left transition ${available ? 'hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md dark:hover:border-blue-800' : 'opacity-80'}`

  return available && href
    ? <Link className={classes} to={href} aria-label={`${title}. ${description}`}>{content}</Link>
    : <div className={classes} aria-disabled="true" aria-label={`${title}. Скоро. ${description}`}>{content}</div>
}
