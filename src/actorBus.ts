export type Handler<T = unknown> = (payload: T, topic: string) => unknown;

interface Subscription {
  pattern: string;
  handler: Handler;
}

export function topicMatches(pattern: string, topic: string): boolean {
  const patternParts = pattern.split('.');
  const topicParts = topic.split('.');
  for (let i = 0; i < patternParts.length; i++) {
    const part = patternParts[i]!;
    if (part === '**') return true;
    if (i >= topicParts.length) return false;
    if (part !== '*' && part !== topicParts[i]) return false;
  }
  return patternParts.length === topicParts.length;
}

export class ActorBus {
  private subscriptions: Subscription[] = [];
  readonly deadLetters: Array<{ topic: string; payload: unknown }> = [];
  private deadLetterHandler: ((topic: string, payload: unknown) => void) | null = null;

  on<T = unknown>(pattern: string, handler: Handler<T>): () => void {
    const sub: Subscription = { pattern, handler: handler as Handler };
    this.subscriptions.push(sub);
    return () => {
      this.subscriptions = this.subscriptions.filter((s) => s !== sub);
    };
  }

  onDeadLetter(handler: (topic: string, payload: unknown) => void): void {
    this.deadLetterHandler = handler;
  }

  emit(topic: string, payload?: unknown): number {
    let delivered = 0;
    for (const sub of this.subscriptions) {
      if (topicMatches(sub.pattern, topic)) {
        sub.handler(payload, topic);
        delivered += 1;
      }
    }
    if (delivered === 0) {
      this.deadLetters.push({ topic, payload });
      this.deadLetterHandler?.(topic, payload);
    }
    return delivered;
  }

  request<T = unknown>(topic: string, payload?: unknown): T | undefined {
    for (const sub of this.subscriptions) {
      if (topicMatches(sub.pattern, topic)) {
        return sub.handler(payload, topic) as T;
      }
    }
    this.deadLetters.push({ topic, payload });
    this.deadLetterHandler?.(topic, payload);
    return undefined;
  }

  listenerCount(pattern?: string): number {
    if (!pattern) return this.subscriptions.length;
    return this.subscriptions.filter((s) => s.pattern === pattern).length;
  }
}
