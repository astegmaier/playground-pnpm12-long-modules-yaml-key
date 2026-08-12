# pnpm 12 writes a `.modules.yaml` key that it cannot parse

Upstream issue: [pnpm/pnpm#13875](https://github.com/pnpm/pnpm/issues/13875)

pnpm 12.0.0-rc.4 can write an invalid quoted simple key under
`hoistedDependencies`, then fail to parse its own `.modules.yaml` during the
next full re-resolution. This also reproduced in a large monorepo at
Microsoft.

## Underlying bug

YAML requires the terminating `:` of a simple key to appear within 1,024
characters of the key's start. pnpm writes dependency paths to `.modules.yaml`
as quoted simple keys:

```yaml
hoistedDependencies:
  "<package-name>@<version>(<peer suffix>)": {
```

The quotes and other YAML syntax count toward that limit. In this reproduction,
the dependency path itself is 1,023 characters, so the `:` appears beyond the
allowed simple-key span.

pnpm's lockfile writer does not have the same problem because it uses YAML's
explicit-key form for the long snapshot key:

```yaml
? '<long dependency path>'
: dependencies:
```

The bug is therefore in pnpm 12's combination of `.modules.yaml`
serialization and its Rust YAML parser, not a general inability to represent
the dependency path in YAML.

## How an overlong key can be generated

pnpm normally prevents extremely long peer suffixes by replacing a suffix near
its default 1,000-character limit with a hash. There are two ways a complete
dependency path can still exceed YAML's simple-key limit:

1. Configure `peersSuffixMaxLength` above its default, allowing a peer suffix
   substantially longer than 1,000 characters to be written in full.
2. Produce a peer suffix just below the hashing threshold. pnpm leaves that
   suffix unhashed, but prepending the package name and version makes the
   complete dependency path too long for a quoted YAML simple key.

This reproduction exercises the second case without overriding
`peersSuffixMaxLength`. The workspace uses public npm packages centered on
`@langchain/community`, which has many optional peers. With
`dedupePeers: true`, nested peer suffixes are removed and the resulting peer
suffix is 997 characters: short enough to remain unhashed, but long enough
that the complete dependency path is 1,023 characters.

## Reproduce

The root `packageManager` field pins pnpm 12.0.0-rc.4. No lockfile or committed
`node_modules` state is required:

```sh
pnpm install
pnpm dedupe
```

`pnpm install` succeeds and generates `node_modules/.modules.yaml`. Then
`pnpm dedupe` fails while parsing that generated file:

```text
Failed to parse "node_modules/.modules.yaml"
while parsing a flow mapping, did not find expected ',' or '}'
```
