import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { RETRY_TTL_MS } from './queue.constants';
import type { CustomerPayload, QueueSnapshot } from './queue.types';
import { QueueGateway } from '../websocket/queue.gateway';

@Injectable()
export class QueueStateService implements OnModuleDestroy {
  private readonly state: QueueSnapshot = {
    mainQueue: [],
    retryQueue: [],
    dlqQueue: [],
    processing: null,
    logs: [],
  };

  private readonly retryTimers = new Map<number, NodeJS.Timeout>();

  constructor(private readonly queueGateway: QueueGateway) {}

  enqueue(customer: CustomerPayload): void {
    const queuedCustomer = {
      ...customer,
      status: 'queued' as const,
    };

    this.state.mainQueue.push(queuedCustomer);
    this.sortMainQueue();
    this.broadcast();
  }

  startProcessing(customerId: number): void {
    const customer =
      this.takeFromList(this.state.mainQueue, customerId) ??
      this.takeFromList(this.state.retryQueue, customerId);

    if (!customer) {
      this.broadcast();
      return;
    }

    this.clearRetryTimer(customerId);
    this.state.processing = {
      ...customer,
      status: 'processing',
    };
    this.broadcast();
  }

  finishProcessing(customerId: number): void {
    if (this.state.processing?.id === customerId) {
      this.state.processing = null;
    }

    this.broadcast();
  }

  moveToRetry(customer: CustomerPayload, retryCount: number): void {
    this.state.processing = null;

    const retryCustomer: CustomerPayload = {
      ...customer,
      retryCount,
      status: 'retry',
    };

    this.takeFromList(this.state.mainQueue, customer.id);
    this.takeFromList(this.state.retryQueue, customer.id);
    this.state.retryQueue.push(retryCustomer);
    this.scheduleRetryReturn(retryCustomer);
    this.broadcast();
  }

  moveToDlq(customer: CustomerPayload, retryCount: number): void {
    this.state.processing = null;
    this.clearRetryTimer(customer.id);
    this.takeFromList(this.state.mainQueue, customer.id);
    this.takeFromList(this.state.retryQueue, customer.id);

    this.state.dlqQueue.push({
      ...customer,
      retryCount,
      status: 'dlq',
    });

    this.broadcast();
  }

  addLog(message: string): void {
    const timestamp = new Date().toISOString();
    this.state.logs = [`${timestamp} ${message}`, ...this.state.logs].slice(0, 40);
    this.broadcast();
  }

  getSnapshot(): QueueSnapshot {
    return {
      mainQueue: [...this.state.mainQueue],
      retryQueue: [...this.state.retryQueue],
      dlqQueue: [...this.state.dlqQueue],
      processing: this.state.processing ? { ...this.state.processing } : null,
      logs: [...this.state.logs],
    };
  }

  onModuleDestroy(): void {
    for (const timer of this.retryTimers.values()) {
      clearTimeout(timer);
    }
  }

  private scheduleRetryReturn(customer: CustomerPayload): void {
    this.clearRetryTimer(customer.id);

    const timer = setTimeout(() => {
      this.takeFromList(this.state.retryQueue, customer.id);
      this.state.mainQueue.push({
        ...customer,
        status: 'queued',
      });
      this.sortMainQueue();
      this.retryTimers.delete(customer.id);
      this.broadcast();
    }, RETRY_TTL_MS);

    this.retryTimers.set(customer.id, timer);
  }

  private clearRetryTimer(customerId: number): void {
    const timer = this.retryTimers.get(customerId);

    if (timer) {
      clearTimeout(timer);
      this.retryTimers.delete(customerId);
    }
  }

  private sortMainQueue(): void {
    this.state.mainQueue.sort((left, right) => {
      if (right.priority !== left.priority) {
        return right.priority - left.priority;
      }

      return left.id - right.id;
    });
  }

  private takeFromList(
    customers: CustomerPayload[],
    customerId: number,
  ): CustomerPayload | undefined {
    const index = customers.findIndex((customer) => customer.id === customerId);

    if (index === -1) {
      return undefined;
    }

    const [customer] = customers.splice(index, 1);
    return customer;
  }

  private broadcast(): void {
    this.queueGateway.emitState(this.getSnapshot());
  }
}

