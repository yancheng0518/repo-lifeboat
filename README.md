# Repo Lifeboat

`repo-lifeboat` scans a local git repository and generates a quick resilience checklist.

It looks for practical signals:

- git remotes
- CI workflows
- README
- license file
- security policy
- code owners
- changelog
- release tags
- lockfiles

## Why

When a repo starts moving fast, simple continuity checks help prevent “works on my machine, vanished from the network” surprises.

## Use

```bash
node src/cli.js --root path/to/repo
node src/cli.js --root path/to/repo --json
```

## Example

```text
Score: 75/100
```

## Development

```bash
npm install
npm test
npm run check
```
