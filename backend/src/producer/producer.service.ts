import { Injectable, Logger } from '@nestjs/common';
import { NORMAL_PRIORITY, QUEUE_NAMES, RETRY_HEADER, VIP_PRIORITY } from '../queue/queue.constants';
import { QueueStateService } from '../queue/queue-state.service';
import { RabbitmqService } from '../queue/rabbitmq.service';
import type { CustomerPayload, CustomerType } from '../queue/queue.types';

@Injectable()
export class ProducerService {
  private readonly logger = new Logger(ProducerService.name);
  private nextId = 1;

  constructor(
    private readonly rabbitmqService: RabbitmqService,
    private readonly queueStateService: QueueStateService,
  ) {}

  async createCustomer(type: CustomerType): Promise<CustomerPayload> {
    const customer: CustomerPayload = {
      id: this.nextId++,
      type,
      priority: this.getPriority(type),
      retryCount: 0,
      createdAt: new Date().toISOString(),
      enqueuedAt: new Date().toISOString(),
      status: 'queued',
    };

    await this.rabbitmqService.sendToQueue(QUEUE_NAMES.main, customer, {
      persistent: true,
      priority: customer.priority,
      headers: {
        [RETRY_HEADER]: 0,
      },
    });

    this.queueStateService.enqueue(customer);

    const typeLabel = type === 'vip' ? 'VIP' : 'normal';
    const message = `[Producer] Customer created id=${customer.id} type=${typeLabel}`;
    this.logger.log(message);
    this.queueStateService.addLog(message);

    return customer;
  }

  getPriority(type: CustomerType): number {
    return type === 'vip' ? VIP_PRIORITY : NORMAL_PRIORITY;
  }
}

