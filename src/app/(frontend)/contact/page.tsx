import type { Metadata } from 'next'

import { getCachedGlobal } from '@/utilities/getGlobals'
import React from 'react'

export const dynamic = 'force-static'
export const revalidate = 600

export default async function ContactPage() {
  const settings = await getCachedGlobal('site-settings', 1)()

  return (
    <div className="pt-24 pb-24">
      <div className="container max-w-3xl">
        <div className="prose dark:prose-invert max-w-none mb-8">
          <h1>Contact</h1>
          <p>Reach out about new projects or collaborations.</p>
        </div>
        {settings?.contactLine ? (
          <p className="text-xl">
            <a className="underline" href={`mailto:${settings.contactLine}`}>
              {settings.contactLine}
            </a>
          </p>
        ) : (
          <p className="text-muted-foreground">Set a contact line in Site Settings.</p>
        )}
      </div>
    </div>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: 'Contact',
  }
}
