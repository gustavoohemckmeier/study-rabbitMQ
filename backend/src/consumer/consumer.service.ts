import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import type { ConsumeMessage } from 'amqplib';
import { MetricsService } from '../metrics/metrics.service';
import { DlqService } from '../dlq/dlq.service';
import { QUEUE_NAMES } from '../queue/queue.constants';
import { QueueStateService } from '../queue/queue-state.service';
import { RabbitmqService } from '../queue/rabbitmq.service';
import type { CustomerPayload } from '../queue/queue.types';
import { RetryService } from '../retry/retry.service';

@Injectable()
export class ConsumerService implements OnModuleInit {
  private readonly logger = new Logger(ConsumerService.name);

  constructor(
    private readonly rabbitmqService: RabbitmqService,
    private readonly retryService: RetryService,
    private readonly dlqService: DlqService,
    private readonly metricsService: MetricsService,
    private readonly queueStateService: QueueStateService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.rabbitmqService.setupTopology();
    await this.rabbitmqService.setPrefetch(1);

    const channel = this.rabbitmqService.getChannel();

    await channel.consume(
      QUEUE_NAMES.main,
      async (message) => {
        if (!message) {
          return;
        }

        try {
          await this.handleMessage(message);
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.stack ?? error.message : String(error);
          this.logger.error(`Unexpected consumer error: ${errorMessage}`);
          this.rabbitmqService.nack(message, true);
        }
      },
      { noAck: false },
    );

    this.logger.log('Consumer is listening to queue.main');
  }

  async handleMessage(message: ConsumeMessage): Promise<void> {
    const customer = this.rabbitmqService.deserializeMessage(message);
    const currentRetryCount = this.retryService.getRetryCount(message.properties.headers);
    const attemptNumber = this.retryService.getAttemptNumber(currentRetryCount);

    this.queueStateService.startProcessing(customer.id);

    const processingMessage = `[Consumer] Processing id=${customer.id}`;
    this.logger.log(processingMessage);
    this.queueStateService.addLog(processingMessage);

    await this.delay(this.getProcessingDelayMs());

    if (this.shouldFailProcessing()) {
      await this.handleFailure(customer, message, currentRetryCount, attemptNumber);
      return;
    }

    this.rabbitmqService.ack(message);
    this.metricsService.incrementProcessed();
    this.queueStateService.finishProcessing(customer.id);

    const successMessage = `[Consumer] Success id=${customer.id}`;
    this.logger.log(successMessage);
    this.queueStateService.addLog(successMessage);
  }

  getProcessingDelayMs(): number {
    return 1000 + Math.floor(Math.random() * 2000);
  }

  shouldFailProcessing(): boolean {
    return Math.random() < 0.2;
  }

  private async handleFailure(
    customer: CustomerPayload,
    message: ConsumeMessage,
    currentRetryCount: number,
    attemptNumber: number,
  ): Promise<void> {
    this.metricsService.incrementFailed();

    const failedMessage = `[Consumer] Failed id=${customer.id} attempt=${attemptNumber}`;
    this.logger.warn(failedMessage);
    this.queueStateService.addLog(failedMessage);

    if (this.retryService.shouldMoveToDlq(currentRetryCount)) {
      await this.dlqService.moveToDlq(customer, currentRetryCount);
      this.rabbitmqService.ack(message);
      return;
    }

    await this.retryService.requeueCustomer(customer, currentRetryCount);
    this.rabbitmqService.ack(message);
  }

  private async delay(durationMs: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, durationMs));
  }
}

