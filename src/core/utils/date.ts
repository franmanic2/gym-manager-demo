/**
 * Parsea un string 'YYYY-MM-DD' como fecha local (medianoche local),
 * evitando el corrimiento de día que provoca `new Date('YYYY-MM-DD')`
 * al interpretarlo como UTC en timezones con offset negativo (ej. Perú, UTC-5).
 */
export function parseLocalDate(dateStr: string): Date {
  const parts = dateStr.split('-').map(Number)
  const year = parts[0] || 1970
  const month = parts[1] || 1
  const day = parts[2] || 1
  return new Date(year, month - 1, day)
}

/**
 * Formatea una fecha local a 'YYYY-MM-DD' sin pasar por UTC
 * (evita el mismo corrimiento de día que produce `toISOString()`).
 */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
