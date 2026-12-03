import { defineConfig } from '@trigen/oxlint'
import baseConfig from '@trigen/oxlint-config'
import moduleConfig from '@trigen/oxlint-config/module'

export default defineConfig({
  ignorePatterns: ['**/package/'],
  env: {
    node: true
  },
  extends: [
    baseConfig,
    moduleConfig
  ],
  rules: {
    'eslint/no-magic-numbers': 'off'
  }
})
