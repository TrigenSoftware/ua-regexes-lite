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

/**
 * The lookaheads the regexes spell out for RE2, as written in the comments in index.js.
 * Inputs are built from a prefix and a text right after it.
 */
const spelledOutLookaheads = [
  {
    id: 'chrome@<=70',
    lookahead: /Chrom(ium|e)\/(\d+)\.(\d+)(\.(\d+)|)([\d.]+$|.*Safari\/(?![\d.]+ Edge\/))/,
    prefix: 'Chrome/70.0.3538.102 Safari/',
    text: '537.36 Edge/18.18362',
    extraTexts: [
      '.',
      ' 537.36 Edge/18',
      '537.36. Edge/18',
      '537.36  Edge/18',
      '537.36 EdgA/42',
      '537.36 Edge/18 PTST/1'
    ]
  },
  {
    id: 'android@4.0.0',
    lookahead: /Android:?[ /-](\d+)(\.(\d+)|)(\.(\d+)|);(?! ARM; Trident)/,
    prefix: 'Android 4.0;',
    text: ' ARM; Trident/7.0',
    extraTexts: []
  }
]

/**
 * Every prefix of the text, the same prefix followed by a character that differs from the text,
 * the whole text, extra texts and all test useragents.
 * @param {string} prefix - Input start.
 * @param {string} text - Text to vary after the prefix.
 * @param {string[]} extraTexts - Extra texts after the prefix.
 * @returns {string[]} Inputs.
 */
function getLookaheadInputs(prefix, text, extraTexts) {
  const texts = [...text].flatMap((_, i) => [text.slice(0, i), `${text.slice(0, i)}~`])

  return [
    ...texts,
    text,
    ...extraTexts
  ]
    .map(input => `${prefix}${input}`)
    .concat(useragents.map(({ ua }) => ua))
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

  describe('spelled-out lookaheads', () => {
    for (const { id, lookahead, prefix, text, extraTexts } of spelledOutLookaheads) {
      it(`${id} should match like ${lookahead}`, () => {
        const { regex } = regexes.find(userAgentRegex => getRegexId(userAgentRegex) === id)
        const inputs = getLookaheadInputs(prefix, text, extraTexts)

        deepEqual(
          inputs.filter(input => regex.test(input)),
          inputs.filter(input => lookahead.test(input))
        )
      })
    }
  })
})
