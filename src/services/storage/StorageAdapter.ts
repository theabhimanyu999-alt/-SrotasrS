export interface IStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  keys(prefix?: string): string[];
  clear(prefix?: string): void;
}

const DEFAULT_NAMESPACE = 'srotas:v1:';

export class InMemoryStorageAdapter implements IStorageAdapter {
  private store = new Map<string, string>();
  private readonly namespace: string;

  constructor(namespace: string = DEFAULT_NAMESPACE) {
    this.namespace = namespace;
  }

  private fullKey(key: string): string {
    return key.startsWith(this.namespace) ? key : `${this.namespace}${key}`;
  }

  getItem(key: string): string | null {
    return this.store.get(this.fullKey(key)) ?? null;
  }

  setItem(key: string, value: string): void {
    this.store.set(this.fullKey(key), value);
  }

  removeItem(key: string): void {
    this.store.delete(this.fullKey(key));
  }

  keys(prefix: string = ''): string[] {
    const fullPrefix = `${this.namespace}${prefix}`;
    const result: string[] = [];
    for (const key of this.store.keys()) {
      if (key.startsWith(fullPrefix)) {
        result.push(key.slice(this.namespace.length));
      }
    }
    return result;
  }

  clear(prefix: string = ''): void {
    for (const key of this.keys(prefix)) {
      this.removeItem(key);
    }
  }
}

export class LocalStorageAdapter implements IStorageAdapter {
  private readonly namespace: string;
  private readonly memoryFallback = new Map<string, string>();

  constructor(namespace: string = DEFAULT_NAMESPACE) {
    this.namespace = namespace;
  }

  private getNativeStorage(): Storage | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
    } catch {
      // Blocked storage in sandboxed/private context
    }
    return null;
  }

  private fullKey(key: string): string {
    return key.startsWith(this.namespace) ? key : `${this.namespace}${key}`;
  }

  getItem(key: string): string | null {
    const fk = this.fullKey(key);
    const native = this.getNativeStorage();
    if (native) {
      try {
        const val = native.getItem(fk);
        if (val !== null) return val;
      } catch {
        // Fallback below
      }
    }
    return this.memoryFallback.get(fk) ?? null;
  }

  setItem(key: string, value: string): void {
    const fk = this.fullKey(key);
    this.memoryFallback.set(fk, value);
    const native = this.getNativeStorage();
    if (native) {
      try {
        native.setItem(fk, value);
      } catch {
        // Quota exceeded or restricted — retained in memoryFallback
      }
    }
  }

  removeItem(key: string): void {
    const fk = this.fullKey(key);
    this.memoryFallback.delete(fk);
    const native = this.getNativeStorage();
    if (native) {
      try {
        native.removeItem(fk);
      } catch {
        // Ignore
      }
    }
  }

  keys(prefix: string = ''): string[] {
    const fullPrefix = `${this.namespace}${prefix}`;
    const out = new Set<string>();
    const native = this.getNativeStorage();
    if (native) {
      try {
        for (let i = 0; i < native.length; i++) {
          const k = native.key(i);
          if (k && k.startsWith(fullPrefix)) {
            out.add(k.slice(this.namespace.length));
          }
        }
      } catch {
        // Ignore
      }
    }
    for (const k of this.memoryFallback.keys()) {
      if (k.startsWith(fullPrefix)) {
        out.add(k.slice(this.namespace.length));
      }
    }
    return Array.from(out);
  }

  clear(prefix: string = ''): void {
    for (const key of this.keys(prefix)) {
      this.removeItem(key);
    }
  }
}

export const defaultStorageAdapter: IStorageAdapter = new LocalStorageAdapter();
