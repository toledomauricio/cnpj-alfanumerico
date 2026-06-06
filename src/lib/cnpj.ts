import { calculateDigit } from './dv.js'

const BASE_LENGTH = 12
const FULL_LENGTH = 14
const REGEX_BASE = /^([A-Z\d]){12}$/
const REGEX_FULL = /^([A-Z\d]){12}(\d){2}$/
const REGEX_MASK = /[./-]/g
const REGEX_INVALID = /[^A-Z\d./-]/
const CNPJ_ZEROED = '00000000000000'
const MASK_PATTERN = /^(\w{2})(\w{3})(\w{3})(\w{4})(\w{2})$/

function clean(cnpj: string): string {
  return cnpj.replace(REGEX_MASK, '')
}

function calculateDV(cnpj: string): string {
  if (REGEX_INVALID.test(cnpj)) {
    throw new Error('CNPJ contains invalid characters. Use only uppercase letters (A-Z), digits (0-9), dots, slashes and hyphens.')
  }

  const base = clean(cnpj)

  if (!REGEX_BASE.test(base)) {
    throw new Error('CNPJ must have exactly 12 alphanumeric characters (A-Z, 0-9).')
  }

  if (base === CNPJ_ZEROED.slice(0, BASE_LENGTH)) {
    throw new Error('CNPJ base cannot be all zeroes.')
  }

  const dv1 = calculateDigit(base)
  const dv2 = calculateDigit(base + dv1)

  return `${dv1}${dv2}`
}

function isValid(cnpj: string): boolean {
  try {
    if (REGEX_INVALID.test(cnpj)) return false

    const cleaned = clean(cnpj)

    if (!REGEX_FULL.test(cleaned)) return false
    if (cleaned === CNPJ_ZEROED) return false

    const base = cleaned.slice(0, BASE_LENGTH)
    const providedDV = cleaned.slice(BASE_LENGTH)
    const calculatedDV = calculateDV(base)

    return providedDV === calculatedDV
  } catch {
    return false
  }
}

function format(cnpj: string): string {
  const cleaned = clean(cnpj)

  if (cleaned.length !== FULL_LENGTH) {
    throw new Error('CNPJ must have exactly 14 characters to be formatted.')
  }

  if (REGEX_INVALID.test(cnpj)) {
    throw new Error('CNPJ contains invalid characters.')
  }

  if (!REGEX_FULL.test(cleaned)) {
    throw new Error('CNPJ must have 12 alphanumeric characters (A-Z, 0-9) followed by 2 numeric digits.')
  }

  return cleaned.replace(MASK_PATTERN, '$1.$2.$3/$4-$5')
}

export { calculateDV, isValid, format, clean }
