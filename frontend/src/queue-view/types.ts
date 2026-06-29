export type CustomerType = 'normal' | 'vip';
export type CustomerStatus = 'queued' | 'processing' | 'retry' | 'dlq';

export interface Customer {
  id: number;
  type: CustomerType;
  priority: number;
  retryCount: number;
  createdAt: string;
  enqueuedAt: string;
  status: CustomerStatus;
}

export interface QueueSnapshot {
  mainQueue: Customer[];
  retryQueue: Customer[];
  dlqQueue: Customer[];
  processing: Customer | null;
  logs: string[];
}

export interface MetricsSnapshot {
  processed: number;
  failed: number;
  retried: number;
  dlq: number;
}

