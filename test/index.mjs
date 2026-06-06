import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import * as lib from '../dist/index.js'

const { calculateDV, isValid, format, clean } = lib

describe('clean', () => {
  it('removes dots, slash and hyphen', () => {
    assert.equal(clean('12.ABC.345/01DE-35'), '12ABC34501DE35')
  })

  it('returns unchanged string if no mask', () => {
    assert.equal(clean('12ABC34501DE35'), '12ABC34501DE35')
  })

  it('accepts empty string', () => {
    assert.equal(clean(''), '')
  })
})

describe('format', () => {
  it('applies mask to valid CNPJ', () => {
    assert.equal(format('12ABC34501DE35'), '12.ABC.345/01DE-35')
  })

  it('applies mask to numeric CNPJ', () => {
    assert.equal(format('00000000000191'), '00.000.000/0001-91')
  })

  it('applies mask even with wrong DV', () => {
    assert.equal(format('12ABC34501DE99'), '12.ABC.345/01DE-99')
  })

  it('throws on less than 14 characters', () => {
    assert.throws(() => format('12ABC34501DE3'), /14 characters/)
  })

  it('throws on more than 14 characters', () => {
    assert.throws(() => format('12ABC34501DE351'), /14 characters/)
  })

  it('throws on invalid character', () => {
    assert.throws(() => format('12ABC34501DE5!'), /invalid/)
  })
})

describe('calculateDV', () => {
  it('calculates DV for alphanumeric CNPJ', () => {
    assert.equal(calculateDV('12ABC34501DE'), '35')
  })

  it('calculates DV for numeric CNPJ', () => {
    assert.equal(calculateDV('000000000001'), '91')
  })

  it('calculates DV for CNPJ with mask', () => {
    assert.equal(calculateDV('12.ABC.345/01DE'), '35')
  })

  it('calculates DV for 1345C3A50001 → 06', () => {
    assert.equal(calculateDV('1345C3A50001'), '06')
  })

  it('calculates DV for R55231B30007 → 57', () => {
    assert.equal(calculateDV('R55231B30007'), '57')
  })

  it('calculates DV for 90.021.382/0001 → 22', () => {
    assert.equal(calculateDV('90.021.382/0001'), '22')
  })

  it('calculates DV for 90.024.778/0001 → 23', () => {
    assert.equal(calculateDV('90.024.778/0001'), '23')
  })

  it('calculates DV for 90.025.108/0001 → 21', () => {
    assert.equal(calculateDV('90.025.108/0001'), '21')
  })

  it('calculates DV for 90.025.255/0001 → 00', () => {
    assert.equal(calculateDV('90.025.255/0001'), '00')
  })

  it('calculates DV for 90.024.420/0001 → 09', () => {
    assert.equal(calculateDV('90.024.420/0001'), '09')
  })

  it('throws on empty string', () => {
    assert.throws(() => calculateDV(''), /12 alphanumeric/)
  })

  it('throws on special characters', () => {
    assert.throws(() => calculateDV('!@#$%&*-_=+^~'), /invalid/)
  })

  it('throws on invalid char at start', () => {
    assert.throws(() => calculateDV('$0123456789A'), /invalid/)
  })

  it('throws on invalid char in middle', () => {
    assert.throws(() => calculateDV('012345?6789A'), /invalid/)
  })

  it('throws on invalid char at end', () => {
    assert.throws(() => calculateDV('0123456789A#'), /invalid/)
  })

  it('throws on lowercase letters', () => {
    assert.throws(() => calculateDV('12ABc34501DE'), /invalid/)
  })

  it('throws on 11 digits', () => {
    assert.throws(() => calculateDV('00000000000'), /12 alphanumeric/)
  })

  it('throws on 13 digits', () => {
    assert.throws(() => calculateDV('00000000000191'), /12 alphanumeric/)
  })

  it('throws if base is zeroed', () => {
    assert.throws(() => calculateDV('000000000000'), /zero/)
  })
})

describe('isValid', () => {
  it('validates alphanumeric CNPJ with mask', () => {
    assert.equal(isValid('12.ABC.345/01DE-35'), true)
  })

  it('validates alphanumeric CNPJ without mask', () => {
    assert.equal(isValid('12ABC34501DE35'), true)
  })

  it('validates numeric CNPJ with mask', () => {
    assert.equal(isValid('90.021.382/0001-22'), true)
  })

  it('validates numeric CNPJ without mask', () => {
    assert.equal(isValid('90021382000122'), true)
  })

  it('validates known numeric CNPJs', () => {
    assert.equal(isValid('90.024.778/0001-23'), true)
    assert.equal(isValid('90.025.108/0001-21'), true)
    assert.equal(isValid('90.025.255/0001-00'), true)
    assert.equal(isValid('90.024.420/0001-09'), true)
    assert.equal(isValid('90.024.781/0001-47'), true)
    assert.equal(isValid('04.740.714/0001-97'), true)
    assert.equal(isValid('44.108.058/0001-29'), true)
    assert.equal(isValid('90.024.780/0001-00'), true)
    assert.equal(isValid('90.024.779/0001-78'), true)
    assert.equal(isValid('00000000000191'), true)
    assert.equal(isValid('ABCDEFGHIJKL80'), true)
  })

  it('rejects empty CNPJ', () => {
    assert.equal(isValid(''), false)
  })

  it('rejects only special chars', () => {
    assert.equal(isValid('!@#$%&*-_=+^~'), false)
  })

  it('rejects invalid char at start', () => {
    assert.equal(isValid('$0123456789ABC'), false)
  })

  it('rejects invalid char in middle', () => {
    assert.equal(isValid('0123456?789ABC'), false)
  })

  it('rejects invalid char at end', () => {
    assert.equal(isValid('0123456789ABC#'), false)
  })

  it('rejects lowercase letter', () => {
    assert.equal(isValid('12.ABc.345/01DE-35'), false)
  })

  it('rejects CNPJ with missing digits', () => {
    assert.equal(isValid('0000000000019'), false)
  })

  it('rejects CNPJ with extra digits', () => {
    assert.equal(isValid('000000000001911'), false)
  })

  it('rejects letter in second DV position', () => {
    assert.equal(isValid('0000000000019L'), false)
  })

  it('rejects letter in first DV position', () => {
    assert.equal(isValid('000000000001P1'), false)
  })

  it('rejects wrong DV on numeric CNPJ', () => {
    assert.equal(isValid('00000000000192'), false)
  })

  it('rejects wrong DV on alphanumeric CNPJ', () => {
    assert.equal(isValid('ABCDEFGHIJKL81'), false)
  })

  it('rejects zeroed CNPJ without mask', () => {
    assert.equal(isValid('00000000000000'), false)
  })

  it('rejects zeroed CNPJ with mask', () => {
    assert.equal(isValid('00.000.000/0000-00'), false)
  })

  it('validates Java Tester CNPJ (12ABC34501DE35)', () => {
    assert.equal(isValid('12ABC34501DE35'), true)
  })

  it('validates Java Tester CNPJ (1345C3A5000106)', () => {
    assert.equal(isValid('1345C3A5000106'), true)
  })

  it('rejects wrong DV (R55231B3000700)', () => {
    assert.equal(isValid('R55231B3000700'), false)
  })

  it('rejects lowercase in middle (1345c3A5000106)', () => {
    assert.equal(isValid('1345c3A5000106'), false)
  })

  it('validates masked format (90.021.382/0001-22)', () => {
    assert.equal(isValid('90.021.382/0001-22'), true)
  })

  it('validates without mask (90.024.778/000123)', () => {
    assert.equal(isValid('90.024.778/000123'), true)
  })

  it('rejects wrong DV (90.025.108/000101)', () => {
    assert.equal(isValid('90.025.108/000101'), false)
  })

  it('rejects invalid length (90.025.255/0001)', () => {
    assert.equal(isValid('90.025.255/0001'), false)
  })

  it('rejects letter in DV (90.024.420/0001A2)', () => {
    assert.equal(isValid('90.024.420/0001A2'), false)
  })
})
