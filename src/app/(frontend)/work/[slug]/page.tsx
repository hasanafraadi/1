import type { Metadata } from 'next'

import { Media } from '@/components/Media'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import RichText from '@/components/RichText'
import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import React, { cache } from 'react'

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const projects = await payload.find({
    collection: 'projects',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  return projects.docs.map(({ slug }) => ({ slug }))
}

export default async function ProjectPage({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await paramsPromise
  const decodedSlug = decodeURIComponent(slug)
  const url = '/work/' + decodedSlug
  const project = await queryProjectBySlug({ slug: decodedSlug })

  if (!project) return <PayloadRedirects url={url} />

  return (
    <article className="pt-24 pb-16">
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}

      <div className="container mb-10">
        {project.year ? <p className="text-sm uppercase mb-3">{project.year}</p> : null}
        <h1 className="text-3xl md:text-5xl mb-4">{project.title}</h1>
        {project.summary ? <p className="text-lg max-w-3xl text-muted-foreground">{project.summary}</p> : null}
      </div>

      {project.cover && typeof project.cover === 'object' ? (
        <div className="container mb-10">
          <Media resource={project.cover} priority />
        </div>
      ) : null}

      {project.body ? (
        <div className="container mb-12">
          <RichText className="max-w-[48rem]" data={project.body} enableGutter={false} />
        </div>
      ) : null}

      {Array.isArray(project.gallery) && project.gallery.length > 0 ? (
        <div className="container grid gap-8">
          {project.gallery.map((item, index) => {
            if (!item || typeof item.image !== 'object' || !item.image) return null

            return (
              <figure key={item.id || index} className="grid gap-3">
                <Media resource={item.image} />
                {item.caption ? <figcaption className="text-sm text-muted-foreground">{item.caption}</figcaption> : null}
              </figure>
            )
          })}
        </div>
      ) : null}
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  const project = await queryProjectBySlug({ slug: decodeURIComponent(slug) })

  return {
    title: project?.title || 'Project',
    description: project?.summary || undefined,
  }
}

const queryProjectBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'projects',
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
