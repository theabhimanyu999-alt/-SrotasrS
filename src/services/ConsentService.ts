import { ConsentRecord } from './types';
import { IConsentRepository } from './repository/Repositories';
import { IAuditLogService } from './AuditLogService';

export interface RecordConsentInput {
  member: string;
  source: string;
  scope: string;
  granted: boolean;
  version?: string;
  time?: string;
}

export interface IConsentService {
  record(input: RecordConsentInput): ConsentRecord;
  grant(member: string, source: string, scope: string, version?: string): ConsentRecord;
  revoke(member: string, source: string, scope: string, version?: string): ConsentRecord;
  hasActiveConsent(member: string, scope: string): boolean;
  getLatestConsent(member: string, scope: string): ConsentRecord | undefined;
  getMemberLedger(member: string): ConsentRecord[];
  listAll(): ConsentRecord[];
}

export const CURRENT_CONSENT_VERSION = 'v1.0';

export class ConsentService implements IConsentService {
  private readonly repo: IConsentRepository;
  private readonly auditLog: IAuditLogService;

  constructor(repo: IConsentRepository, auditLog: IAuditLogService) {
    this.repo = repo;
    this.auditLog = auditLog;
  }

  record(input: RecordConsentInput): ConsentRecord {
    const entry: ConsentRecord = {
      id: `CNS-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      member: input.member.trim(),
      source: input.source,
      scope: input.scope,
      granted: Boolean(input.granted),
      time: input.time || new Date().toISOString(),
      version: input.version || CURRENT_CONSENT_VERSION,
    };

    this.repo.save(entry);
    this.auditLog.log({
      actor: input.member.trim() || 'patient',
      action: entry.granted ? 'consent.granted' : 'consent.revoked',
      entityType: 'consent',
      entityId: entry.id,
      summary: `${entry.granted ? 'Granted' : 'Revoked'} consent for ${entry.scope} via ${entry.source} (${entry.version})`,
      metadata: {
        member: entry.member,
        source: entry.source,
        scope: entry.scope,
        granted: entry.granted,
        version: entry.version,
      },
    });

    return entry;
  }

  grant(
    member: string,
    source: string,
    scope: string,
    version: string = CURRENT_CONSENT_VERSION
  ): ConsentRecord {
    return this.record({ member, source, scope, granted: true, version });
  }

  revoke(
    member: string,
    source: string,
    scope: string,
    version: string = CURRENT_CONSENT_VERSION
  ): ConsentRecord {
    return this.record({ member, source, scope, granted: false, version });
  }

  hasActiveConsent(member: string, scope: string): boolean {
    const latest = this.getLatestConsent(member, scope);
    return Boolean(latest?.granted);
  }

  getLatestConsent(member: string, scope: string): ConsentRecord | undefined {
    return this.repo.getByMemberAndScope(member, scope)[0];
  }

  getMemberLedger(member: string): ConsentRecord[] {
    return this.repo.getByMember(member);
  }

  listAll(): ConsentRecord[] {
    return this.repo.getAll().sort((a, b) => b.time.localeCompare(a.time));
  }
}
