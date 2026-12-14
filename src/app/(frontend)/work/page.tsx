import type { Metadata } from 'next/types'

import { ProjectCard } from '@/components/ProjectCard'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

export const dynamic = 'force-static'
export const revalidate = 600

export default async function WorkPage() {
  const payload = await getPayload({ config: configPromise })

  const projects = await payload.find({
    collection: 'projects',
    depth: 1,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    sort: 'order',
    where: {
      _status: {
        equals: 'published',
      },
    },
  })

  return (
    <div className="pt-24 pb-24">
      <div className="container mb-16">
        <div className="prose dark:prose-invert max-w-none">
          <h1>Work</h1>
          <p>Published projects from the portfolio.</p>
        </div>
      </div>

      <div className="container">
        <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-12 gap-y-4 gap-x-4 lg:gap-y-8 lg:gap-x-8">
          {projects.docs.map((project) => (
            <div className="col-span-4" key={project.id}>
              <ProjectCard className="h-full" doc={project} />
            </div>
          ))}
        </div>
        {projects.docs.length === 0 ? (
          <p className="text-muted-foreground">No published projects yet. Add one in /admin.</p>
        ) : null}
      </div>
    </div>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: 'Work',
  }
}
