const WEIGHTS = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]

const BASE_CHAR_CODE = '0'.charCodeAt(0)

function charValue(char: string): number {
  return char.charCodeAt(0) - BASE_CHAR_CODE
}

function calculateDigit(cnpj: string): number {
  const weightsLength = WEIGHTS.length
  const offset = weightsLength - cnpj.length
  let sum = 0
  for (let i = 0; i < cnpj.length; i++) {
    sum += charValue(cnpj[i]) * WEIGHTS[offset + i]
  }
  const remainder = sum % 11
  return remainder < 2 ? 0 : 11 - remainder
}

export { calculateDigit }
