import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

import type { Project } from '../../../payload-types'

export const revalidateProject: CollectionAfterChangeHook<Project> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    if (doc._status === 'published') {
      const path = `/work/${doc.slug}`

      payload.logger.info(`Revalidating project at path: ${path}`)

      revalidatePath(path)
      revalidatePath('/work')
      revalidatePath('/')
      revalidateTag('projects-sitemap', 'max')
      revalidateTag('pages-sitemap', 'max')
    }

    if (previousDoc?._status === 'published') {
      if (doc._status !== 'published' || previousDoc.slug !== doc.slug) {
        const oldPath = `/work/${previousDoc.slug}`

        payload.logger.info(`Revalidating old project at path: ${oldPath}`)

        revalidatePath(oldPath)
        revalidatePath('/work')
        revalidatePath('/')
        revalidateTag('projects-sitemap', 'max')
        revalidateTag('pages-sitemap', 'max')
      }
    }
  }

  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Project> = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    const path = `/work/${doc?.slug}`

    revalidatePath(path)
    revalidatePath('/work')
    revalidatePath('/')
    revalidateTag('projects-sitemap', 'max')
    revalidateTag('pages-sitemap', 'max')
  }

  return doc
}
