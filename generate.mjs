import fs from 'node:fs/promises'

const key = `pkg@1.0.0${'(peer@1.0.0)'.repeat(85)}`
await fs.mkdir('node_modules', { recursive: true })
await fs.writeFile('node_modules/.modules.yaml', `hoistPattern:
  - '*'
hoistedDependencies:
  ${JSON.stringify(key)}:
    pkg: private
included:
  dependencies: true
  devDependencies: true
  optionalDependencies: true
layoutVersion: 5
nodeLinker: isolated
packageManager: pnpm@11.17.0
pendingBuilds: []
prunedAt: Mon, 11 Aug 2026 00:00:00 GMT
publicHoistPattern: []
registries:
  default: https://registry.npmjs.org/
skipped: []
storeDir: .pnpm-store
virtualStoreDir: .pnpm
virtualStoreDirMaxLength: 120
`)

