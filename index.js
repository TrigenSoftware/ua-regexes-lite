/**
 * @typedef {import('./index.d').UserAgentRegex} UserAgentRegex
 */

/**
 * RE2 has no lookarounds, so negative lookaheads are spelled out:
 * the input either ends or differs from the text at some character,
 * `(?!ab)` is `($|[^a]|a($|[^b]))`.
 */

/**
 * Optional version parts are nested, `(\.(\d+)(\.(\d+)|)|)`, not consecutive, `(\.(\d+)|)(\.(\d+)|)`,
 * so when versions are put in place of `(\d+)`, the next part can't take the digits of a skipped one.
 */

/**
 * Version parts are the ones caniuse names: numbers it doesn't name, like builds, aren't read,
 * and a minor of Presto Opera, which has two digits, is read by its first digit, `(\d+)\d(\D|$)`.
 */

/** @type {UserAgentRegex[]} */
export const regexes = [
  {
    regex: /IE (\d+)\.(\d+)/,
    family: 'ie',
    maxVersion: [
      7,
      Infinity,
      Infinity
    ]
  },
  /**
   * IE can be in Compatability Mode (IE 7.0)
   * so we need to check Trident version
   */
  {
    regex: /Trident\/4\.0/,
    family: 'ie',
    version: [
      8,
      0,
      0
    ]
  },
  {
    regex: /Trident\/5\.0/,
    family: 'ie',
    version: [
      9,
      0,
      0
    ]
  },
  {
    regex: /Trident\/6\.0/,
    family: 'ie',
    version: [
      10,
      0,
      0
    ]
  },
  {
    regex: /Trident\/[78]\.0/,
    family: 'ie',
    version: [
      11,
      0,
      0
    ]
  },
  /**
   * EdgeHTML Edge, the number after the major is a build
   */
  {
    regex: /Edge\/(\d+)\.\d+/,
    family: 'edge',
    maxVersion: [
      18,
      Infinity,
      Infinity
    ]
  },
  {
    regex: /Edge?\/(\d+)\.(\d+)(\.(\d+)|)/,
    family: 'edge'
  },
  {
    regex: /Firefox\/(\d+)\.(\d+)(\.(\d+)|)/,
    family: 'firefox'
  },
  {
    regex: /Chrom(ium|e)\/(\d+)\.(\d+)(\.(\d+)|)/,
    family: 'chrome'
  },
  /**
   * Ignore Edge with EdgeHTML engine:
   * it puts `Edge/<version>` right after `Safari/<version>`.
   * The part after `Safari\/` is spelled out `(?![\d.]+ Edge\/)`.
   * The rest of the version follows the patch only, and then comes the end or not a digit and not a dot,
   * so the version parts can't run on into longer numbers when versions are put in place of `(\d+)`.
   */
  {
    regex: /Chrom(ium|e)\/(\d+)\.(\d+)(\.(\d+)(\.[\d.]*|)|)($|[^\d.].{0,299}Safari\/($|[^\d.]|[\d.]+($|[^\d. ]| ($|[^E]|E($|[^d]|d($|[^g]|g($|[^e]|e($|[^/]))))))))/,
    family: 'chrome',
    maxVersion: [
      70,
      Infinity,
      Infinity
    ]
  },
  /**
   * Safari on iPad have desktop-like useragent
   * Some versions contains letter subversions
   * GNOME Web (X11) is based on WebKit and should be detected as Safari
   */
  {
    regex: /(Maci|X11).{1,300} Version\/(\d+)\.(\d+)([.,](\d+)|)( \(\w+\)|)( Mobile\/\w+|) Safari\//,
    family: 'safari'
  },
  /**
   * Presto Opera
   */
  {
    regex: /Opera\/9\.80.{1,300}Version\/(\d+)\.(\d+)\d(\D|$)/,
    family: 'opera',
    maxVersion: [
      12,
      15,
      0
    ]
  },
  /**
   * Chromium based Opera
   */
  {
    regex: /Chrome.{1,300}OPR\/(\d+)\.(\d+)\.(\d+)/,
    family: 'opera',
    minVersion: [
      15,
      0,
      0
    ]
  },
  {
    regex: /(CPU[ +]OS|iPhone[ +]OS|CPU[ +]iPhone|CPU IPhone OS|CPU iPad OS)[ +]+(\d+)[_.](\d+)([_.](\d+)|)/,
    family: 'ios_saf'
  },
  /**
   * Ignore IE Mobile 11
   */
  {
    regex: /[^e] (CPU[ +]OS|iPhone[ +]OS|CPU[ +]iPhone|CPU IPhone OS|CPU iPad OS)[ +]+(\d+)[_.](\d+)([_.](\d+)|)/,
    family: 'ios_saf',
    version: [
      7,
      0,
      3
    ]
  },
  {
    regex: /Opera Mini/,
    family: 'op_mini'
  },
  {
    regex: /Android Donut/,
    family: 'android',
    version: [
      1,
      2,
      0
    ]
  },
  {
    regex: /Android Eclair/,
    family: 'android',
    version: [
      2,
      1,
      0
    ]
  },
  {
    regex: /Android Froyo/,
    family: 'android',
    version: [
      2,
      2,
      0
    ]
  },
  {
    regex: /Android Gingerbread/,
    family: 'android',
    version: [
      2,
      3,
      0
    ]
  },
  {
    regex: /Android Honeycomb/,
    family: 'android',
    version: [
      3,
      0,
      0
    ]
  },
  {
    regex: /Android:?[ /-](\d+)(\.(\d+)(\.(\d+)|)|)/,
    family: 'android'
  },
  /**
   * Ignore IE Mobile 11.
   * The part after `;` is spelled out `(?! ARM; Trident)`.
   */
  {
    regex: /Android:?[ /-](\d+)(\.(\d+)(\.(\d+)|)|);($|[^ ]| ($|[^A]|A($|[^R]|R($|[^M]|M($|[^;]|;($|[^ ]| ($|[^T]|T($|[^r]|r($|[^i]|i($|[^d]|d($|[^e]|e($|[^n]|n($|[^t])))))))))))))/,
    family: 'android',
    version: [
      4,
      0,
      0
    ]
  },
  {
    regex: /PlayBook.{1,300}RIM Tablet OS (\d+)\.(\d+)\.(\d+)/,
    family: 'bb'
  },
  {
    regex: /(Black[bB]erry|BB10).{1,300}Version\/(\d+)\.\d+\.\d+/,
    family: 'bb'
  },
  /**
   * Presto Opera Mobile
   */
  {
    regex: /Opera\/[\d.]+ \([^)]{0,100}Opera Mobi[^)]{0,100}\) Presto\/[\d.]+ Version\/(\d+)\.(\d+)\d(\D|$)/,
    family: 'op_mob',
    maxVersion: [
      12,
      16,
      0
    ]
  },
  /**
   * Chromium based Opera Mobile
   */
  {
    regex: /Mobile Safari.{1,300}OPR\/(\d+)\.\d+\.\d+/,
    family: 'op_mob',
    minVersion: [
      14,
      0,
      0
    ]
  },
  {
    regex: /Android.{1,300}Firefox\/(\d+)\.(\d+)(\.(\d+)|)/,
    family: 'and_ff'
  },
  {
    regex: /Android.{1,300}Chrom(ium|e)\/(\d+)\.(\d+)(\.(\d+)|)/,
    family: 'and_chr'
  },
  {
    regex: /IEMobile[ /](\d+)\.(\d+)/,
    family: 'ie_mob'
  },
  {
    regex: /Android.{1,300}(UC? ?Browser|UCWEB|U3)[ /]?(\d+)\.(\d+)\.(\d+)/,
    family: 'and_uc'
  },
  {
    regex: /SamsungBrowser\/(\d+)\.(\d+)/,
    family: 'samsung'
  },
  {
    regex: /Android.{1,300}MQQBrowser\/(\d+)(\.(\d+)(\.(\d+)|)|)/,
    family: 'and_qq'
  },
  {
    regex: /baidubrowser[/\s](\d+)(\.(\d+)(\.(\d+)|)|)/,
    family: 'baidu'
  },
  {
    regex: /K[Aa][Ii]OS\/(\d+)\.(\d+)(\.(\d+)|)/,
    family: 'kaios'
  }
]
