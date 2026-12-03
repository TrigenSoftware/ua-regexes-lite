/**
 * Hostile inputs to catch super-linear backtracking.
 * Each chunk is repeated to fill an equal share of the input,
 * so a regex meets many starts of a match and many near-matches of its end.
 */
export const hostileInputs = [
  ['Opera/Opera Mobi '],
  ['Opera/1 (Opera Mobi '],
  ['Opera/1 (', 'Opera Mobi '],
  ['Opera/9.80', 'Version/'],
  ['Android', 'Chrome/'],
  ['Android', 'Firefox/'],
  ['Android', 'MQQBrowser/'],
  ['Android', 'UCBrowser/'],
  ['Maci', ' Version/1.1'],
  ['Chrome', 'OPR/'],
  ['Mobile Safari', 'OPR/'],
  ['PlayBook', 'RIM Tablet OS '],
  ['BlackBerry', 'Version/'],
  ['Chrome/1.1 ', 'Safari/1 Edge/'],
  /**
   * A long version number that does not end the input
   */
  ['Chrome/1.', '1', 'x']
]

/**
 * @param {string[]} chunks - Chunks to repeat.
 * @param {number} length - Input length.
 * @returns {string} Hostile input.
 */
export function getHostileInput(chunks, length) {
  return chunks
    .map(chunk => chunk.repeat(Math.floor(length / chunks.length / chunk.length)))
    .join('')
}
