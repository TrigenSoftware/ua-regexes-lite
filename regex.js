/**
 * Create a regex from source parts.
 * @param {...string} parts - Regex source parts.
 * @returns {RegExp} Regex.
 */
/* @__NO_SIDE_EFFECTS__ */
export function regex(...parts) {
  return new RegExp(parts.join(''))
}

/**
 * RE2 has no lookarounds, so `(?!text)` is spelled out:
 * the input either ends or differs from `text` at some character.
 * @param {string} text - Text that must not follow.
 * @returns {string} Regex source.
 */
/* @__NO_SIDE_EFFECTS__ */
export function notFollowedBy(text) {
  return [...text].reduceRight((rest, char) => {
    const escaped = char.replace(/[$()*+\-./?[\\\]^{|}]/g, '\\$&')

    return `($|[^${escaped}]${rest && `|${escaped}${rest}`})`
  }, '')
}
