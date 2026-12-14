const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const getContactHref = (contactLine: string): string | null => {
  const value = contactLine.trim()
  if (!value) return null
  if (emailPattern.test(value)) return `mailto:${value}`
  if (/^https?:\/\//i.test(value)) return value
  return null
}
