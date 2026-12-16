import { describe, expect, it } from 'vitest';
import { ActorBus, topicMatches } from '../src/actorBus';

describe('actor bus', () => {
  it('matches segment wildcards', () => {
    expect(topicMatches('user.*.login', 'user.42.login')).toBe(true);
    expect(topicMatches('user.**', 'user.42.settings.theme')).toBe(true);
    expect(topicMatches('user.*', 'user.42.login')).toBe(false);
  });

  it('emits, requests and dead-letters', () => {
    const bus = new ActorBus();
    const seen: string[] = [];
    bus.on('chat.*', (_p, topic) => { seen.push(topic); });
    expect(bus.emit('chat.room1', 'hi')).toBe(1);
    expect(bus.emit('nowhere', 1)).toBe(0);
    expect(bus.deadLetters).toHaveLength(1);
    bus.on('math.add', (p) => { const { a, b } = p as { a: number; b: number }; return a + b; });
    expect(bus.request<number>('math.add', { a: 2, b: 3 })).toBe(5);
    expect(seen).toEqual(['chat.room1']);
  });
});
