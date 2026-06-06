import { calculateDV, isValid, format, clean } from './dist/index.js'

const dv = calculateDV('12ABC34501DE')
console.log(`Check digit: ${dv}`) // 35

const valido = isValid('12.ABC.345/01DE-35')
const invalido = isValid('12.ABC.345/01DE-99')
console.log(`Valid: ${valido}`) // true
console.log(`Invalid: ${invalido}`) // false

const mascarado = format('12ABC34501DE35')
console.log(`Formatted: ${mascarado}`) // 12.ABC.345/01DE-35

const limpo = clean('12.ABC.345/01DE-35')
console.log(`Cleaned: ${limpo}`) // 12ABC34501DE35
