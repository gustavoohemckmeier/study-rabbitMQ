export type CustomerType = 'normal' | 'vip';
export type CustomerStatus = 'queued' | 'processing' | 'retry' | 'dlq';

export interface CustomerPayload {
  id: number;
  type: CustomerType;
  priority: number;
  retryCount: number;
  createdAt: string;
  enqueuedAt: string;
  status: CustomerStatus;
}

export interface QueueSnapshot {
  mainQueue: CustomerPayload[];
  retryQueue: CustomerPayload[];
  dlqQueue: CustomerPayload[];
  processing: CustomerPayload | null;
  logs: string[];
}

export interface MetricsSnapshot {
  processed: number;
  failed: number;
  retried: number;
  dlq: number;
}

