# rt-actor-bus

Lightweight in-memory typed actor/event bus with segment wildcards, request–reply, subscriptions, and dead letters. A TypeScript package for realtime sync, state machines, and presence that runs locally, with a test suite designed to pass completely offline.

## Problem

Realtime apps fan events through topics with wildcards and request-reply shortcuts. This bus keeps routing deterministic and observable.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { ActorBus } from 'rt-actor-bus';

const bus = new ActorBus();
const off = bus.on('chat.*', (msg) => console.log(msg));
bus.emit('chat.room1', 'hello');
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Patterns split on `.`: `*` matches one segment, `**` matches the rest. `emit` delivers to all matches and returns the count; `request` returns the first responder; misses land in `deadLetters` and fire the dead-letter hook.

## Usage

```ts
import { ActorBus } from 'rt-actor-bus';

const bus = new ActorBus();
bus.on('ping', () => 'pong');
console.log(bus.request('ping'));
```

## License

Apache-2.0. See [LICENSE](LICENSE).
