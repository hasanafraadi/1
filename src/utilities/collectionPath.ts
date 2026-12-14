import type { CollectionSlug } from 'payload'

const collectionPrefixMap: Partial<Record<CollectionSlug, string>> = {
  posts: '/posts',
  projects: '/work',
  pages: '',
}

export const getCollectionPath = (
  collection: CollectionSlug | string | null | undefined,
  slug?: string | null,
): string => {
  if (!slug) return '/'

  if (collection === 'pages') {
    return slug === 'home' ? '/' : `/${slug}`
  }

  const prefix = collectionPrefixMap[collection as CollectionSlug]

  if (prefix === undefined) {
    return `/${collection}/${slug}`
  }

  return `${prefix}/${slug}`
}
