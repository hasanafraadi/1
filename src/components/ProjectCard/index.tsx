import Link from 'next/link'
import React from 'react'

import type { Project } from '@/payload-types'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

type ProjectCardData = Pick<Project, 'title' | 'slug' | 'year' | 'summary' | 'cover'>

export const ProjectCard: React.FC<{
  className?: string
  doc: ProjectCardData
}> = ({ className, doc }) => {
  const { title, slug, year, summary, cover } = doc
  const href = `/work/${slug}`

  return (
    <article className={cn('border border-border rounded-lg overflow-hidden bg-card', className)}>
      <Link href={href} className="block">
        <div className="relative w-full">
          {cover && typeof cover === 'object' ? (
            <Media resource={cover} size="33vw" />
          ) : (
            <div className="p-8 text-sm text-muted-foreground">No cover</div>
          )}
        </div>
        <div className="p-4">
          {year ? <p className="text-sm uppercase mb-2">{year}</p> : null}
          {title ? <h3 className="text-xl font-semibold">{title}</h3> : null}
          {summary ? <p className="mt-2 text-sm text-muted-foreground">{summary}</p> : null}
        </div>
      </Link>
    </article>
  )
}
