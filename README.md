# pnpm 12 cannot parse a long key that it writes to `.modules.yaml`

pnpm 12.0.0-rc.4 can write a quoted `hoistedDependencies` key longer than
1,024 characters and then fail to parse that file on the next full
re-resolution. This also reproduced in a large monorepo at Microsoft.

The workspace package uses public npm packages centered on
`@langchain/community`, which has a large set of optional peer dependencies.
The resolved peers produce a 1,067-character key in
`node_modules/.modules.yaml`.

`peersSuffixMaxLength` is raised so pnpm keeps the full peer suffix instead of
replacing it with a hash. This makes the clean fixture reproduce the same
unhashed dependency path that was present in the large monorepo.

## Reproduce

The root `packageManager` field pins pnpm 12.0.0-rc.4. From a clean checkout:

```sh
pnpm install
pnpm dedupe
```

`pnpm install` succeeds and generates `node_modules/.modules.yaml`. Then
`pnpm dedupe` fails while parsing the generated file:

```text
Failed to parse "node_modules/.modules.yaml"
while parsing a flow mapping, did not find expected ',' or '}'
```

The quoted YAML mapping key is invalid because its terminating `:` appears
after YAML's 1,024-character simple-key limit.
