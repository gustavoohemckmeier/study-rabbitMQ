import { Injectable, Logger } from '@nestjs/common';
import { MAX_RETRIES, QUEUE_NAMES, RETRY_HEADER } from '../queue/queue.constants';
import { MetricsService } from '../metrics/metrics.service';
import { QueueStateService } from '../queue/queue-state.service';
import { RabbitmqService } from '../queue/rabbitmq.service';
import type { CustomerPayload } from '../queue/queue.types';

@Injectable()
export class RetryService {
  private readonly logger = new Logger(RetryService.name);

  constructor(
    private readonly rabbitmqService: RabbitmqService,
    private readonly queueStateService: QueueStateService,
    private readonly metricsService: MetricsService,
  ) {}

  getRetryCount(headers: Record<string, unknown> = {}): number {
    const retryCount = headers[RETRY_HEADER];
    return typeof retryCount === 'number' ? retryCount : 0;
  }

  incrementRetryCount(currentRetryCount: number): number {
    return currentRetryCount + 1;
  }

  getAttemptNumber(retryCount: number): number {
    return retryCount + 1;
  }

  shouldMoveToDlq(currentRetryCount: number): boolean {
    return currentRetryCount >= MAX_RETRIES;
  }

  async requeueCustomer(
    customer: CustomerPayload,
    currentRetryCount: number,
  ): Promise<number> {
    const nextRetryCount = this.incrementRetryCount(currentRetryCount);

    await this.rabbitmqService.sendToQueue(QUEUE_NAMES.retry, customer, {
      persistent: true,
      priority: customer.priority,
      headers: {
        [RETRY_HEADER]: nextRetryCount,
      },
    });

    this.metricsService.incrementRetried();
    this.queueStateService.moveToRetry(customer, nextRetryCount);

    const message = `[Retry] Requeued id=${customer.id} attempt=${this.getAttemptNumber(nextRetryCount)}`;
    this.logger.log(message);
    this.queueStateService.addLog(message);

    return nextRetryCount;
  }
}

