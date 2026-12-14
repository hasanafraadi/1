import type { Metadata } from 'next'

import RichText from '@/components/RichText'
import { getContactHref } from '@/utilities/contactHref'
import { getCachedGlobal } from '@/utilities/getGlobals'
import React from 'react'

export const dynamic = 'force-static'
export const revalidate = 600

export default async function AboutPage() {
  const settings = await getCachedGlobal('site-settings', 1)()
  const contactHref = settings?.contactLine ? getContactHref(settings.contactLine) : null

  return (
    <div className="pt-24 pb-24">
      <div className="container max-w-3xl">
        <div className="prose dark:prose-invert max-w-none mb-8">
          <h1>About</h1>
          <p className="text-xl">{settings?.siteName || 'Designer Portfolio'}</p>
        </div>
        {settings?.shortBio ? <RichText data={settings.shortBio} enableGutter={false} /> : null}
        {settings?.contactLine ? (
          <p className="mt-10">
            {contactHref ? (
              <a className="underline" href={contactHref}>
                {settings.contactLine}
              </a>
            ) : (
              settings.contactLine
            )}
          </p>
        ) : (
          <p className="mt-10 text-muted-foreground">Add a short bio and contact line in Site Settings.</p>
        )}
      </div>
    </div>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: 'About',
  }
}
