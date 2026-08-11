# pnpm 12 cannot parse a long key in pnpm 11's `.modules.yaml`

The failing `node_modules/.modules.yaml` is committed in this repository; no
fixture generation is required.

pnpm 11 may emit a quoted `hoistedDependencies` key longer than 1,024
characters when a package has a large peer suffix. JavaScript pnpm accepts
that file, while pnpm 12's Rust YAML parser rejects it because YAML simple keys
require the `:` indicator within 1,024 characters.

## Reproduce with pnpm 12

The committed `package.json` pins pnpm 12.0.0-rc.3:

```sh
time pnpm dedupe
```

Expected result:

```text
ERR_PNPM_MODULES_YAML_PARSE_YAML
unexpected event: expected mapping start
```

## Compare with pnpm 11

Change the root `packageManager` field:

```diff
-  "packageManager": "pnpm@12.0.0-rc.3"
+  "packageManager": "pnpm@11.17.0"
```

Then run the same command:

```sh
time env CI=true pnpm dedupe
```

pnpm 11 accepts the committed modules state and completes successfully. It
rewrites `.modules.yaml`, so restore the fixture before repeating the pnpm 12
case:

```sh
git restore package.json node_modules/.modules.yaml
```

The pnpm 12 compatibility fix rewrites only overlong quoted mapping keys to
YAML's explicit-key form in memory before deserialization. It leaves the
on-disk file unchanged.
