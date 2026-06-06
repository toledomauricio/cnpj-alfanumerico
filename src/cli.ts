#!/usr/bin/env node

import process from 'node:process'
import { calculateDV, isValid, format, clean } from './lib/cnpj.js'

function printHelp() {
  console.log(`
cnpj-alfanumerico — CNPJ validation and check digit calculation for the new Brazilian alphanumeric format

USAGE
  $ cnpj-alfanumerico calc <cnpj>           Calculate check digit
  $ cnpj-alfanumerico validate <cnpj>        Validate full CNPJ
  $ cnpj-alfanumerico format <cnpj>          Apply mask XX.XXX.XXX/XXXX-XX
  $ cnpj-alfanumerico clean <cnpj>           Remove mask characters
  $ cnpj-alfanumerico --help                 Show this help

EXAMPLES
  $ cnpj-alfanumerico calc 12ABC34501DE
  > 35

  $ cnpj-alfanumerico validate 12.ABC.345/01DE-35
  > Valid

  $ cnpj-alfanumerico validate 12.ABC.345/01DE-99
  > Invalid

  $ cnpj-alfanumerico format 12ABC34501DE35
  > 12.ABC.345/01DE-35
`)
}

function runCalc(args: string[]) {
  for (const cnpj of args) {
    try {
      const dv = calculateDV(cnpj)
      console.log(dv)
    } catch (e) {
      console.error(`Error calculating DV for "${cnpj}":`, (e as Error).message)
      process.exitCode = 1
    }
  }
}

function runValidate(args: string[]) {
  for (const cnpj of args) {
    const valid = isValid(cnpj)
    console.log(`${cnpj} → ${valid ? 'Valid' : 'Invalid'}`)
  }
}

function runFormat(args: string[]) {
  for (const cnpj of args) {
    try {
      console.log(format(cnpj))
    } catch (e) {
      console.error(`Error formatting "${cnpj}":`, (e as Error).message)
      process.exitCode = 1
    }
  }
}

function runClean(args: string[]) {
  for (const cnpj of args) {
    console.log(clean(cnpj))
  }
}

function main() {
  const args = process.argv.slice(2)

  if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    printHelp()
    return
  }

  const command = args[0]
  const commandArgs = args.slice(1)

  switch (command) {
    case 'calc':
      runCalc(commandArgs)
      break
    case 'validate':
      runValidate(commandArgs)
      break
    case 'format':
      runFormat(commandArgs)
      break
    case 'clean':
      runClean(commandArgs)
      break
    default:
      console.error(`Unknown command: "${command}"`)
      console.error('Use --help to see available commands.')
      process.exitCode = 1
  }
}

main()
