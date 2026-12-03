import {
  equal,
  ok
} from 'assert'
import {
  describe,
  it
} from 'node:test'
import {
  regex,
  notFollowedBy
} from '../regex.js'

describe('regex', () => {
  describe('regex', () => {
    it('should join source parts', () => {
      equal(regex('a\\d', '+$').source, 'a\\d+$')
    })
  })

  describe('notFollowedBy', () => {
    it('should match like a negative lookahead', () => {
      const text = ' ARM; Trident'
      const lookahead = new RegExp(`^;(?!${text})`)
      const spelledOut = regex('^;', notFollowedBy(text))
      // Every prefix of the text, the same prefix followed by a different character, and the whole text
      const inputs = [...text].flatMap((_, i) => [`;${text.slice(0, i)}`, `;${text.slice(0, i)}x`])

      inputs.push(`;${text}`, `;${text}/7.0`)

      for (const input of inputs) {
        equal(spelledOut.test(input), lookahead.test(input), input)
      }
    })

    it('should escape special characters', () => {
      const spelledOut = regex('^', notFollowedBy('a.b'))

      ok(spelledOut.test('axb'))
      ok(!spelledOut.test('a.b'))
    })
  })
})
