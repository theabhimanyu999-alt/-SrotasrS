import { PaymentMethod, PaymentRecord, PaymentRefundRecord } from './types';
import { IPaymentRepository } from './repository/Repositories';
import { IAuditLogService } from './AuditLogService';

export interface CreatePaymentRequest {
  idempotencyKey: string;
  referenceType: 'lab_order' | 'doctor_appointment';
  referenceId: string;
  amount: number;
  method: PaymentMethod;
  metadata?: Record<string, unknown>;
}

export interface ConfirmPaymentOptions {
  simulateFailure?: boolean;
  failureCode?: string;
  failureReason?: string;
  gatewayTransactionId?: string;
}

export interface RefundPaymentRequest {
  paymentId: string;
  idempotencyKey: string;
  amount?: number;
  reason?: string;
}

export interface RefundPaymentResult {
  ok: boolean;
  payment?: PaymentRecord;
  refund?: PaymentRefundRecord;
  error?: string;
}

export interface IPaymentProvider {
  readonly mode: 'test' | 'live';
  createPayment(input: CreatePaymentRequest): PaymentRecord;
  confirmPayment(paymentId: string, options?: ConfirmPaymentOptions): PaymentRecord;
  failPayment(paymentId: string, reason: string, code?: string): PaymentRecord;
  refundPayment(input: RefundPaymentRequest): RefundPaymentResult;
  getPayment(paymentId: string): PaymentRecord | undefined;
  getByIdempotencyKey(key: string): PaymentRecord | undefined;
  getByReference(
    referenceType: PaymentRecord['referenceType'],
    referenceId: string
  ): PaymentRecord[];
}

export class TestModePaymentProvider implements IPaymentProvider {
  readonly mode = 'test' as const;
  private readonly paymentRepo: IPaymentRepository;
  private readonly auditLog: IAuditLogService;
  private nextFailureRule: { reason: string; code: string } | null = null;

  constructor(paymentRepo: IPaymentRepository, auditLog: IAuditLogService) {
    this.paymentRepo = paymentRepo;
    this.auditLog = auditLog;
  }

  /**
   * Allows tests/QA to force the next confirmation to fail cleanly without touching UI.
   */
  simulateNextFailure(
    reason: string = 'Bank authorization declined in test mode',
    code: string = 'TEST_DECLINED'
  ): void {
    this.nextFailureRule = { reason, code };
  }

  clearSimulatedFailure(): void {
    this.nextFailureRule = null;
  }

  createPayment(input: CreatePaymentRequest): PaymentRecord {
    const existing = this.paymentRepo.getByIdempotencyKey(input.idempotencyKey);
    if (existing) {
      return existing;
    }

    const nowISO = new Date().toISOString();
    const normalizedAmount = Math.max(0, Math.round(input.amount));

    const record: PaymentRecord = {
      id: `PAY-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      idempotencyKey: input.idempotencyKey,
      referenceType: input.referenceType,
      referenceId: input.referenceId,
      amount: normalizedAmount,
      currency: 'INR',
      method: input.method,
      status: 'created',
      gatewayMode: 'test',
      gatewayTransactionId: `test_txn_${Math.random().toString(36).slice(2, 10)}`,
      refundedAmount: 0,
      refunds: [],
      metadata: input.metadata,
      createdAt: nowISO,
      updatedAt: nowISO,
    };

    this.paymentRepo.save(record);
    this.auditLog.log({
      actor: 'payment_gateway_test',
      action: 'payment.created',
      entityType: 'payment',
      entityId: record.id,
      summary: `Created test-mode payment ${record.id} for ${record.referenceType} ${record.referenceId} (₹${record.amount})`,
      metadata: {
        idempotencyKey: record.idempotencyKey,
        method: record.method,
        amount: record.amount,
      },
    });

    return record;
  }

  confirmPayment(paymentId: string, options: ConfirmPaymentOptions = {}): PaymentRecord {
    const current = this.paymentRepo.getById(paymentId);
    if (!current) {
      throw new Error(`Payment ${paymentId} not found`);
    }

    if (current.status === 'succeeded') {
      return current;
    }

    const forcedFailure = this.nextFailureRule;
    if (forcedFailure) {
      this.nextFailureRule = null;
    }

    const shouldFail =
      Boolean(options.simulateFailure) ||
      Boolean(forcedFailure) ||
      Boolean(current.metadata?.simulateFailure);

    if (shouldFail) {
      return this.failPayment(
        paymentId,
        options.failureReason ||
          forcedFailure?.reason ||
          'Payment authorization failed in test gateway',
        options.failureCode || forcedFailure?.code || 'GATEWAY_DECLINED'
      );
    }

    const updated = this.paymentRepo.update(paymentId, {
      status: 'succeeded',
      gatewayTransactionId: options.gatewayTransactionId || current.gatewayTransactionId,
      failureCode: undefined,
      failureReason: undefined,
      updatedAt: new Date().toISOString(),
    });

    if (!updated) {
      throw new Error(`Failed to update payment ${paymentId}`);
    }

    this.auditLog.log({
      actor: 'payment_gateway_test',
      action: 'payment.succeeded',
      entityType: 'payment',
      entityId: updated.id,
      summary: `Captured ₹${updated.amount} for ${updated.referenceType} ${updated.referenceId}`,
      metadata: {
        gatewayTransactionId: updated.gatewayTransactionId,
        method: updated.method,
      },
    });

    return updated;
  }

  failPayment(
    paymentId: string,
    reason: string,
    code: string = 'PAYMENT_FAILED'
  ): PaymentRecord {
    const current = this.paymentRepo.getById(paymentId);
    if (!current) {
      throw new Error(`Payment ${paymentId} not found`);
    }

    const updated = this.paymentRepo.update(paymentId, {
      status: 'failed',
      failureCode: code,
      failureReason: reason,
      updatedAt: new Date().toISOString(),
    });

    if (!updated) {
      throw new Error(`Failed to update payment ${paymentId}`);
    }

    this.auditLog.log({
      actor: 'payment_gateway_test',
      action: 'payment.failed',
      entityType: 'payment',
      entityId: updated.id,
      summary: `Payment failed (${code}): ${reason}`,
      metadata: { referenceType: updated.referenceType, referenceId: updated.referenceId },
    });

    return updated;
  }

  refundPayment(input: RefundPaymentRequest): RefundPaymentResult {
    const current = this.paymentRepo.getById(input.paymentId);
    if (!current) {
      return { ok: false, error: 'Payment record not found' };
    }

    const existingRefund = current.refunds.find(
      (r) => r.idempotencyKey === input.idempotencyKey
    );
    if (existingRefund) {
      return { ok: true, payment: current, refund: existingRefund };
    }

    if (current.status !== 'succeeded' && current.status !== 'partially_refunded') {
      return { ok: false, error: `Cannot refund payment in status ${current.status}` };
    }

    const remaining = Math.max(0, current.amount - current.refundedAmount);
    if (remaining <= 0) {
      return { ok: false, error: 'Payment is already fully refunded' };
    }

    const refundAmount =
      input.amount !== undefined
        ? Math.min(remaining, Math.max(0, Math.round(input.amount)))
        : remaining;

    if (refundAmount <= 0) {
      return { ok: false, error: 'Refund amount must be positive' };
    }

    const refundRecord: PaymentRefundRecord = {
      id: `RFD-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      idempotencyKey: input.idempotencyKey,
      amount: refundAmount,
      reason: input.reason,
      status: 'succeeded',
      payoutStatus: 'pending',
      createdAt: new Date().toISOString(),
    };

    const nextRefundedAmount = current.refundedAmount + refundAmount;
    const nextStatus =
      nextRefundedAmount >= current.amount ? 'refunded' : 'partially_refunded';

    const updated = this.paymentRepo.update(current.id, {
      refundedAmount: nextRefundedAmount,
      refunds: [...current.refunds, refundRecord],
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    });

    if (updated) {
      this.auditLog.log({
        actor: 'payment_gateway_test',
        action: 'payment.refunded',
        entityType: 'payment',
        entityId: updated.id,
        summary: `Refunded ₹${refundAmount} (${nextStatus}) for ${updated.referenceType} ${updated.referenceId}`,
        metadata: {
          refundId: refundRecord.id,
          idempotencyKey: input.idempotencyKey,
          reason: input.reason,
        },
      });
    }

    return { ok: true, payment: updated, refund: refundRecord };
  }

  getPayment(paymentId: string): PaymentRecord | undefined {
    return this.paymentRepo.getById(paymentId);
  }

  getByIdempotencyKey(key: string): PaymentRecord | undefined {
    return this.paymentRepo.getByIdempotencyKey(key);
  }

  getByReference(
    referenceType: PaymentRecord['referenceType'],
    referenceId: string
  ): PaymentRecord[] {
    return this.paymentRepo.getByReference(referenceType, referenceId);
  }
}
