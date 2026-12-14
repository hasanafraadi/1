import type { GlobalAfterChangeHook } from 'payload'
import { revalidatePath, revalidateTag } from 'next/cache'

export const revalidateSiteSettings: GlobalAfterChangeHook = ({ doc, req: { payload, context } }) => {
  if (!context.disableRevalidate) {
    payload.logger.info('Revalidating site settings pages')

    revalidatePath('/')
    revalidatePath('/about')
    revalidatePath('/contact')
    revalidateTag('global_site-settings', 'max')
  }

  return doc
}
