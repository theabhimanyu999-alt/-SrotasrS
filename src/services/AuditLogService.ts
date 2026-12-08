import { AuditLogEntry } from './types';
import { IAuditLogRepository } from './repository/Repositories';

export interface LogAuditInput {
  actor: string;
  action: string;
  entityType: AuditLogEntry['entityType'];
  entityId: string;
  summary: string;
  metadata?: Record<string, unknown>;
  correlationId?: string;
}

export interface AuditQueryFilter {
  entityType?: AuditLogEntry['entityType'];
  entityId?: string;
  actor?: string;
  action?: string;
  limit?: number;
}

export interface IAuditLogService {
  log(input: LogAuditInput): AuditLogEntry;
  query(filter?: AuditQueryFilter): AuditLogEntry[];
  getByEntity(entityType: AuditLogEntry['entityType'], entityId?: string): AuditLogEntry[];
  clear(): void;
}

export class AuditLogService implements IAuditLogService {
  private readonly repo: IAuditLogRepository;

  constructor(repo: IAuditLogRepository) {
    this.repo = repo;
  }

  log(input: LogAuditInput): AuditLogEntry {
    const entry: AuditLogEntry = {
      id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      timestamp: new Date().toISOString(),
      actor: input.actor || 'system',
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      summary: input.summary,
      metadata: input.metadata,
      correlationId: input.correlationId,
    };
    return this.repo.save(entry);
  }

  query(filter: AuditQueryFilter = {}): AuditLogEntry[] {
    const results = this.repo.find((entry) => {
      if (filter.entityType && entry.entityType !== filter.entityType) return false;
      if (filter.entityId && entry.entityId !== filter.entityId) return false;
      if (filter.actor && entry.actor !== filter.actor) return false;
      if (filter.action && entry.action !== filter.action) return false;
      return true;
    });
    const sorted = results.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    return typeof filter.limit === 'number' ? sorted.slice(0, filter.limit) : sorted;
  }

  getByEntity(entityType: AuditLogEntry['entityType'], entityId?: string): AuditLogEntry[] {
    return this.repo
      .getByEntity(entityType, entityId)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }

  clear(): void {
    this.repo.clear();
  }
}
