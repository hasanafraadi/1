import type { Metadata } from 'next'

import { ProjectCard } from '@/components/ProjectCard'
import RichText from '@/components/RichText'
import { getCachedGlobal } from '@/utilities/getGlobals'
import configPromise from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

export const dynamic = 'force-static'
export const revalidate = 600

export default async function HomePage() {
  const payload = await getPayload({ config: configPromise })
  const settings = await getCachedGlobal('site-settings', 1)()

  const featured = await payload.find({
    collection: 'projects',
    depth: 1,
    limit: 6,
    overrideAccess: false,
    sort: 'order',
    where: {
      and: [
        {
          _status: {
            equals: 'published',
          },
        },
        {
          featured: {
            equals: true,
          },
        },
      ],
    },
  })

  return (
    <div className="pt-24 pb-24">
      <div className="container mb-16 max-w-4xl">
        <p className="text-sm uppercase tracking-[0.2em] mb-4 text-muted-foreground">Portfolio</p>
        <h1 className="text-4xl md:text-6xl mb-6">{settings?.siteName || 'Designer Portfolio'}</h1>
        {settings?.shortBio ? (
          <div className="max-w-2xl text-muted-foreground">
            <RichText data={settings.shortBio} enableGutter={false} />
          </div>
        ) : (
          <p className="text-lg text-muted-foreground max-w-2xl">
            Personal website and portfolio. Manage projects and posts in the admin.
          </p>
        )}
        <div className="mt-8 flex gap-4">
          <Link className="underline" href="/work">
            View work
          </Link>
          <Link className="underline" href="/about">
            About
          </Link>
          <Link className="underline" href="/contact">
            Contact
          </Link>
        </div>
      </div>

      <div className="container">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="text-2xl">Featured projects</h2>
          <Link className="text-sm underline" href="/work">
            All work
          </Link>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-12 gap-y-4 gap-x-4 lg:gap-y-8 lg:gap-x-8">
          {featured.docs.map((project) => (
            <div className="col-span-4" key={project.id}>
              <ProjectCard className="h-full" doc={project} />
            </div>
          ))}
        </div>
        {featured.docs.length === 0 ? (
          <p className="text-muted-foreground">Publish a featured project in /admin to show it here.</p>
        ) : null}
      </div>
    </div>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getCachedGlobal('site-settings', 1)()

  return {
    title: settings?.siteName || 'Designer Portfolio',
  }
}
