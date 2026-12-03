# Screeps AI

TypeScript Screeps AI built with the
[Screeps TypeScript Starter](https://github.com/screepers/screeps-typescript-starter) toolchain.

## Design

The tick loop currently controls the room containing the `Base` spawn. A room controller
coordinates four small subsystems:

- **Room parsing** periodically caches safe energy sources, walkable harvesting spots,
  keeper lairs, and owned towers in room memory.
- **Construction** lays roads from spawns to safe sources once the room reaches RCL 2.
- **Spawning** keeps a persistent creep plan in memory, recreating enabled harvesters and
  builders with worker bodies sized to the room's energy capacity.
- **Execution** runs each planned creep and known tower. Towers attack the nearest hostile.

Creep behavior is a role-driven state machine. Roles choose the next state, while reusable
states perform harvesting, draining, transferring, building, repairing, upgrading, or
waiting. Harvesters prioritize refilling room structures; builders draw stored energy and
prioritize controller safety, repairs, construction, then upgrading.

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
