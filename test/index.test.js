import { deepEqual } from 'assert'
import {
  describe,
  it
} from 'node:test'
import { RE2JS } from 're2js'
import { regexes } from '../index.js'
import {
  getRegexId,
  useragents
} from './useragents.js'

/**
 * Engines the regexes should work with:
 * JavaScript and RE2, which has no lookarounds and backreferences (Go, Envoy, etc.).
 */
const engines = [
  {
    name: 'RegExp',
    compile: regex => regex
  },
  {
    name: 'RE2',
    compile: regex => RE2JS.compile(regex.source)
  }
]

/**
 * @param {(regex: RegExp) => { test(input: string): boolean }} compile - Compile regex with the engine.
 * @param {string} ua - Useragent.
 * @returns {string[]} Ids of the matched regexes.
 */
function getMatchedRegexIds(compile, ua) {
  return regexes
    .filter(({ regex }) => compile(regex).test(ua))
    .map(getRegexId)
}

describe('regexes', () => {
  for (const { name, compile } of engines) {
    describe(name, () => {
      it('should compile every regex', () => {
        for (const { regex } of regexes) {
          compile(regex)
        }
      })

      for (const { ua, regex } of useragents) {
        it(`${ua} should match [${regex.join(', ')}]`, () => {
          deepEqual(getMatchedRegexIds(compile, ua), regex)
        })
      }
    })
  }
})
