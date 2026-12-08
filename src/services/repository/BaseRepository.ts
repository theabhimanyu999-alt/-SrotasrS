import { IStorageAdapter } from '../storage/StorageAdapter';

export interface EntityWithId {
  id: string;
}

export interface IRepository<T extends EntityWithId> {
  getAll(): T[];
  getById(id: string): T | undefined;
  find(predicate: (item: T) => boolean): T[];
  save(item: T): T;
  saveMany(items: T[]): T[];
  update(id: string, partial: Partial<T>): T | undefined;
  delete(id: string): boolean;
  replaceAll(items: T[]): T[];
  clear(): void;
  count(): number;
}

export interface ISingletonRepository<T> {
  get(): T;
  save(value: T): T;
  update(partial: Partial<T>): T;
  reset(): T;
}

export class LocalStorageRepository<T extends EntityWithId> implements IRepository<T> {
  private readonly storageKey: string;
  private readonly storage: IStorageAdapter;
  private readonly seedFactory?: () => T[];
  private readonly schemaVersion: number;

  constructor(
    storage: IStorageAdapter,
    collectionName: string,
    seedFactory?: () => T[],
    schemaVersion: number = 1
  ) {
    this.storage = storage;
    this.storageKey = `repo:${collectionName}`;
    this.seedFactory = seedFactory;
    this.schemaVersion = schemaVersion;
    this.ensureSeeded();
  }

  private ensureSeeded(): void {
    const raw = this.storage.getItem(this.storageKey);
    if (raw === null && this.seedFactory) {
      this.writeRecords(this.seedFactory());
      return;
    }
    if (raw !== null && this.seedFactory) {
      try {
        const parsed = JSON.parse(raw) as { v?: number; items?: T[] };
        if (parsed?.v !== this.schemaVersion) {
          this.writeRecords(this.seedFactory());
        }
      } catch {
        this.writeRecords(this.seedFactory());
      }
    }
  }

  private readRecords(): T[] {
    const raw = this.storage.getItem(this.storageKey);
    if (!raw) {
      return this.seedFactory ? this.seedFactory() : [];
    }
    try {
      const parsed = JSON.parse(raw) as { v?: number; items?: T[] } | T[];
      if (Array.isArray(parsed)) return parsed;
      return Array.isArray(parsed?.items) ? parsed.items : [];
    } catch {
      return this.seedFactory ? this.seedFactory() : [];
    }
  }

  private writeRecords(items: T[]): void {
    this.storage.setItem(
      this.storageKey,
      JSON.stringify({
        v: this.schemaVersion,
        items,
      })
    );
  }

  getAll(): T[] {
    return this.readRecords();
  }

  getById(id: string): T | undefined {
    return this.readRecords().find((item) => item.id === id);
  }

  find(predicate: (item: T) => boolean): T[] {
    return this.readRecords().filter(predicate);
  }

  save(item: T): T {
    const items = this.readRecords();
    const idx = items.findIndex((x) => x.id === item.id);
    const next = [...items];
    if (idx >= 0) {
      next[idx] = item;
    } else {
      next.unshift(item);
    }
    this.writeRecords(next);
    return item;
  }

  saveMany(incoming: T[]): T[] {
    if (incoming.length === 0) return [];
    const items = this.readRecords();
    const map = new Map<string, T>();
    for (const item of items) {
      map.set(item.id, item);
    }
    for (const item of incoming) {
      map.set(item.id, item);
    }
    this.writeRecords(Array.from(map.values()));
    return incoming;
  }

  update(id: string, partial: Partial<T>): T | undefined {
    const items = this.readRecords();
    const idx = items.findIndex((x) => x.id === id);
    if (idx < 0) return undefined;
    const updated = { ...items[idx], ...partial, id } as T;
    const next = [...items];
    next[idx] = updated;
    this.writeRecords(next);
    return updated;
  }

  delete(id: string): boolean {
    const items = this.readRecords();
    const filtered = items.filter((x) => x.id !== id);
    if (filtered.length === items.length) return false;
    this.writeRecords(filtered);
    return true;
  }

  replaceAll(items: T[]): T[] {
    this.writeRecords([...items]);
    return items;
  }

  clear(): void {
    this.writeRecords([]);
  }

  count(): number {
    return this.readRecords().length;
  }
}

export class LocalStorageSingletonRepository<T> implements ISingletonRepository<T> {
  private readonly storageKey: string;
  private readonly storage: IStorageAdapter;
  private readonly defaultFactory: () => T;

  constructor(storage: IStorageAdapter, docName: string, defaultFactory: () => T) {
    this.storage = storage;
    this.storageKey = `doc:${docName}`;
    this.defaultFactory = defaultFactory;
    if (this.storage.getItem(this.storageKey) === null) {
      this.save(this.defaultFactory());
    }
  }

  get(): T {
    const raw = this.storage.getItem(this.storageKey);
    if (!raw) {
      const def = this.defaultFactory();
      this.save(def);
      return def;
    }
    try {
      return JSON.parse(raw) as T;
    } catch {
      const def = this.defaultFactory();
      this.save(def);
      return def;
    }
  }

  save(value: T): T {
    this.storage.setItem(this.storageKey, JSON.stringify(value));
    return value;
  }

  update(partial: Partial<T>): T {
    const current = this.get();
    const next = { ...current, ...partial };
    return this.save(next);
  }

  reset(): T {
    const def = this.defaultFactory();
    return this.save(def);
  }
}
