# pnpm 12 cannot parse a long key in pnpm 11's `.modules.yaml`

pnpm 11 writes `node_modules/.modules.yaml` as YAML and may emit a quoted
`hoistedDependencies` key longer than 1,024 characters when a package has a
large peer suffix.

JavaScript pnpm accepts that file. pnpm 12's Rust YAML parser rejects it
because YAML simple keys require the `:` indicator within 1,024 characters.

## Reproduce

```sh
npm run setup
npm run generate
```

pnpm 11 accepts the generated modules state:

```sh
CI=true tools/pnpm11/node_modules/.bin/pnpm dedupe
```

pnpm 12 fails before installation:

```sh
CI=true tools/pnpm12/node_modules/.bin/pnpm dedupe
```

Expected error:

```text
ERR_PNPM_MODULES_YAML_PARSE_YAML
unexpected event: expected mapping start
```

The compatibility fix rewrites only overlong quoted mapping keys to YAML's
explicit-key form in memory before deserialization. It leaves the on-disk file
unchanged.
