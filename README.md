# Mimic documentation

This repository contains the Mintlify site for Mimic. Published pages are MDX files, and site configuration lives in `docs.json`.

## Develop locally

Install the [Mintlify CLI](https://www.npmjs.com/package/mint), then start the local preview from this directory:

```bash
npm install --global mint
mint dev
```

Open `http://localhost:3000` to review the site.

## Validate changes

Run the dependency-free documentation checks before committing:

```bash
npm test
```

The validator checks `docs.json`, navigation targets, page frontmatter, internal links, and known starter placeholders.

## AI-assisted writing

Mintlify publishes a skill for documentation tools:

```bash
npx skills add https://mintlify.com/docs
```

See [Mintlify's agent guide](https://www.mintlify.com/docs/agent) for current AI-tool setup instructions.

## Publishing changes

The Mintlify GitHub app deploys changes from the configured default branch. Use a local preview and `npm test` before you push a documentation change.
