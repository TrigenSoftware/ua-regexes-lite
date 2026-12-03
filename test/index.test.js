import {
  deepEqual,
  ok
} from 'assert'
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
import {
  getHostileInput,
  hostileInputs
} from './hostile.js'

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
 * A regex should check a hostile input of this length within the time budget.
 * The budget is generous, so the test doesn't flake on CI.
 */
const hostileInputLength = 64 * 1024
const timeBudget = 100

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

/**
 * @param {RegExp} regex - Regex to check.
 * @param {string} input - Input to check.
 * @returns {number} The best time of 3 runs, in milliseconds.
 */
function measure(regex, input) {
  let best = Infinity

  for (let i = 0; i < 3; i++) {
    const start = performance.now()

    regex.test(input)
    best = Math.min(best, performance.now() - start)
  }

  return best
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

  describe('backtracking', () => {
    for (const { regex } of regexes) {
      it(`${regex} should check hostile inputs within ${timeBudget} ms`, () => {
        for (const chunks of hostileInputs) {
          const time = measure(regex, getHostileInput(chunks, hostileInputLength))

          ok(time < timeBudget, `${JSON.stringify(chunks)}: ${time.toFixed(1)} ms`)
        }
      })
    }
  })
})
