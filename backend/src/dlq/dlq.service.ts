import { Injectable, Logger } from '@nestjs/common';
import { MetricsService } from '../metrics/metrics.service';
import { QUEUE_NAMES, RETRY_HEADER } from '../queue/queue.constants';
import { QueueStateService } from '../queue/queue-state.service';
import { RabbitmqService } from '../queue/rabbitmq.service';
import type { CustomerPayload } from '../queue/queue.types';

@Injectable()
export class DlqService {
  private readonly logger = new Logger(DlqService.name);

  constructor(
    private readonly rabbitmqService: RabbitmqService,
    private readonly queueStateService: QueueStateService,
    private readonly metricsService: MetricsService,
  ) {}

  async moveToDlq(customer: CustomerPayload, currentRetryCount: number): Promise<void> {
    await this.rabbitmqService.sendToQueue(QUEUE_NAMES.dlq, customer, {
      persistent: true,
      priority: customer.priority,
      headers: {
        [RETRY_HEADER]: currentRetryCount,
      },
    });

    this.metricsService.incrementDlq();
    this.queueStateService.moveToDlq(customer, currentRetryCount);

    const message = `[DLQ] Customer id=${customer.id} moved to dead letter queue`;
    this.logger.warn(message);
    this.queueStateService.addLog(message);
  }
}

