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

/**
 * Put version parts in place of `(\d+)`, like browserslist-useragent-regexp does.
 * @param {RegExp} regex - Regex with version parts.
 * @param {(string | undefined)[]} parts - Version parts, `undefined` keeps the pattern.
 * @returns {RegExp} Regex with the version.
 */
function putVersion(regex, parts) {
  let i = 0

  return new RegExp(regex.source.replaceAll('(\\d+)', pattern => parts[i++] ?? pattern))
}

/**
 * @param {RegExp} regex - Regex with version parts.
 * @param {string} ua - Useragent.
 * @returns {{ parts: (string | undefined)[], starts: (number | undefined)[], end: number } | null} Version parts, their starts and the end of the version in the useragent.
 */
function findVersion(regex, ua) {
  let i = 0
  const match = new RegExp(regex.source.replaceAll('(\\d+)', () => `(?<v${i++}>\\d+)`), 'd').exec(ua)

  if (!match?.groups) {
    return null
  }

  const indices = Object.values(match.indices.groups)

  return {
    parts: Object.values(match.groups),
    starts: indices.map(index => index?.[0]),
    end: Math.max(...indices.filter(Boolean).map(([, end]) => end))
  }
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

  describe('versions', () => {
    for (const { ua } of useragents) {
      for (const regex of regexes) {
        const version = !regex.version && findVersion(regex.regex, ua)

        if (!version) {
          continue
        }

        // A part read by its first digit, `(\d+)\d`, is followed by its other digit
        if (!regex.regex.source.includes('(\\d+)\\d')) {
          it(`${getRegexId(regex)} should not take a digit after the version of ${ua}`, () => {
            const { parts, end } = version
            const match = putVersion(regex.regex, parts).exec(`${ua.slice(0, end)}1${ua.slice(end)}`)

            // The version at the end of a regex is bounded where it's put in
            ok(!match || match.index > end || match.index + match[0].length <= end)
          })
        }

        if (version.parts.length < 3) {
          continue
        }

        it(`${getRegexId(regex)} should not take the digits of a skipped version part for the next one in ${ua}`, () => {
          const { parts, starts } = version

          for (let i = 1; i < parts.length - 1; i++) {
            const start = starts[i]

            if (start === undefined) {
              continue
            }

            // Another value skips the part if it's optional, and the next part gets its digits
            const match = putVersion(regex.regex, [
              ...parts.slice(0, i),
              parts[i] === '0' ? '1' : '0',
              parts[i],
              ...parts.slice(i + 2)
            ]).exec(ua)

            ok(!match || match.index > start || match.index + match[0].length <= start, `Part ${i}`)
          }
        })
      }
    }
  })

  describe('caniuse versions', () => {
    // Useragents have numbers caniuse doesn't name: builds, and the second digit of Presto Opera minors
    const cases = [
      ['opera@<=12.15.0', 'Opera/9.80 (Macintosh; Intel Mac OS X 10.6.8) Presto/2.12.388 Version/12.15', ['12', '1']],
      ['opera@<=12.15.0', 'Opera/9.80 (Windows NT 6.1; WOW64; U; en) Presto/2.10.289 Version/12.00', ['12', '0']],
      ['op_mob@<=12.16.0', 'Opera/9.80 (S60; SymbOS; Opera Mobi/SYB-1107071606; U; en) Presto/2.8.149 Version/11.10', ['11', '1']],
      ['op_mob@<=12.16.0', 'Opera/12.02 (Android 4.1; Linux; Opera Mobi/ADR-1111101157; U; en-US) Presto/2.9.201 Version/12.02', ['12', '0']],
      ['edge@<=18', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/70.0.3538.102 Safari/537.36 Edge/18.18363', ['18']],
      ['bb', 'Mozilla/5.0 (BlackBerry; U; BlackBerry 9900; en) AppleWebKit/534.11+ (KHTML, like Gecko) Version/7.1.0.346 Mobile Safari/534.11+', ['7']],
      ['bb', 'Mozilla/5.0 (BB10; Touch) AppleWebKit/537.35+ (KHTML, like Gecko) Version/10.3.3.3216 Mobile Safari/537.35+', ['10']],
      ['op_mob@>=14.0.0', 'Mozilla/5.0 (Linux; Android 12; Pixel 3a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.5112.97 Mobile Safari/ 537.36 OPR/71.3.3718.67322', ['71']]
    ]

    for (const [id, ua, parts] of cases) {
      it(`${id} should read ${parts.join('.')} from ${ua}`, () => {
        const regex = regexes.find(regex => getRegexId(regex) === id && regex.regex.test(ua))

        deepEqual(findVersion(regex.regex, ua)?.parts, parts)
      })
    }
  })
})
