import type { GlobalConfig } from 'payload'

import { authenticated } from '../access/authenticated'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { revalidateSiteSettings } from './hooks/revalidateSiteSettings'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  access: {
    read: () => true,
    update: authenticated,
  },
  fields: [
    {
      name: 'siteName',
      type: 'text',
      required: true,
      defaultValue: 'Designer Portfolio',
    },
    {
      name: 'shortBio',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
            FixedToolbarFeature(),
          ]
        },
      }),
    },
    {
      name: 'contactLine',
      type: 'text',
      admin: {
        description:
          'Shown on About and Contact. Email addresses and http(s) URLs become links; other text is shown as plain text.',
      },
    },
    {
      name: 'themeName',
      type: 'text',
      defaultValue: 'default',
      admin: {
        description: 'Theme key for this deploy. Used later to switch public looks per person.',
      },
    },
  ],
  hooks: {
    afterChange: [revalidateSiteSettings],
  },
}
