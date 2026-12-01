# Screeps AI

TypeScript Screeps AI built with the
[Screeps TypeScript Starter](https://github.com/screepers/screeps-typescript-starter) toolchain.

## Local development

```sh
npm install
npm run typecheck
npm run lint
npm test
npm run build
```

The local build writes the bundled Screeps module to `dist/main.js` without uploading it.

## Deployment

Copy `screeps.sample.json` to `screeps.json`, configure a destination, and use the matching script:

```sh
npm run push-main
```

`screeps.json` is ignored by Git.
