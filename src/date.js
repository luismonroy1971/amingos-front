export function parseDdMmYyyyToIso(dateString) {
  if (!dateString || typeof dateString !== 'string') return null
  const parts = dateString.split('/')
  if (parts.length !== 3) return null
  const [ddRaw, mmRaw, yyyyRaw] = parts
  const dd = Number(ddRaw)
  const mm = Number(mmRaw)
  const yyyy = Number(yyyyRaw)
  if (!Number.isInteger(dd) || !Number.isInteger(mm) || !Number.isInteger(yyyy)) return null
  if (yyyy < 1900 || yyyy > 2100) return null
  if (mm < 1 || mm > 12) return null
  if (dd < 1 || dd > 31) return null
  const iso = `${String(yyyy).padStart(4, '0')}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`
  return iso
}

export function isoToDdMm(iso) {
  if (!iso || typeof iso !== 'string') return ''
  const parts = iso.split('-')
  if (parts.length !== 3) return ''
  const [, mm, dd] = parts
  if (!mm || !dd) return ''
  return `${dd}/${mm}`
}

export function isoToDdMmYyyy(iso) {
  if (!iso || typeof iso !== 'string') return ''
  const parts = iso.split('-')
  if (parts.length !== 3) return ''
  const [yyyy, mm, dd] = parts
  if (!yyyy || !mm || !dd) return ''
  return `${dd}/${mm}/${yyyy}`
}

export function toIsoDate({ year, month, day }) {
  const yyyy = Number(year)
  const mm = Number(month)
  const dd = Number(day)
  if (!Number.isInteger(yyyy) || !Number.isInteger(mm) || !Number.isInteger(dd)) return null
  if (yyyy < 1900 || yyyy > 2100) return null
  if (mm < 1 || mm > 12) return null
  if (dd < 1 || dd > 31) return null
  return `${String(yyyy).padStart(4, '0')}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`
}
