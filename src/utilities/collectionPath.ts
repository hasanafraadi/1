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

  // Keep `/home` for the CMS page document so draft/live preview hit `[slug]`,
  // not the portfolio homepage at `/`.
  if (collection === 'pages') {
    return `/${slug}`
  }

  const prefix = collectionPrefixMap[collection as CollectionSlug]

  if (prefix === undefined) {
    return `/${collection}/${slug}`
  }

  return `${prefix}/${slug}`
}
