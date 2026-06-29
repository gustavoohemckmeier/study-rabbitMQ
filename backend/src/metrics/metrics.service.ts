import { Injectable } from '@nestjs/common';
import type { MetricsSnapshot } from '../queue/queue.types';
import { QueueGateway } from '../websocket/queue.gateway';

@Injectable()
export class MetricsService {
  private metrics: MetricsSnapshot = {
    processed: 0,
    failed: 0,
    retried: 0,
    dlq: 0,
  };

  constructor(private readonly queueGateway: QueueGateway) {}

  incrementProcessed(): void {
    this.metrics.processed += 1;
    this.broadcast();
  }

  incrementFailed(): void {
    this.metrics.failed += 1;
    this.broadcast();
  }

  incrementRetried(): void {
    this.metrics.retried += 1;
    this.broadcast();
  }

  incrementDlq(): void {
    this.metrics.dlq += 1;
    this.broadcast();
  }

  getSnapshot(): MetricsSnapshot {
    return { ...this.metrics };
  }

  private broadcast(): void {
    this.queueGateway.emitMetrics(this.getSnapshot());
  }
}

