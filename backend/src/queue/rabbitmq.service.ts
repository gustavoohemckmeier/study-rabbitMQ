import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import type { Channel, ChannelModel, ConsumeMessage, Options } from 'amqplib';
import { connect } from 'amqplib';
import {
  MAX_PRIORITY,
  QUEUE_NAMES,
  RETRY_TTL_MS,
} from './queue.constants';
import type { CustomerPayload } from './queue.types';

@Injectable()
export class RabbitmqService implements OnModuleDestroy {
  private readonly logger = new Logger(RabbitmqService.name);
  private connection?: ChannelModel;
  private channel?: Channel;
  private topologyReady = false;
  private isConnecting = false;

  private readonly maxConnectionAttempts = Number(
    process.env.RABBITMQ_MAX_CONNECTION_ATTEMPTS ?? 15,
  );
  private readonly retryDelayMs = Number(
    process.env.RABBITMQ_RETRY_DELAY_MS ?? 2000,
  );

  async ensureConnected(): Promise<Channel> {
    if (this.channel) {
      return this.channel;
    }

    if (this.isConnecting) {
      await this.delay(this.retryDelayMs);
      return this.ensureConnected();
    }

    const url = process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672';

    this.isConnecting = true;

    try {
      for (let attempt = 1; attempt <= this.maxConnectionAttempts; attempt += 1) {
        try {
          this.connection = await connect(url);
          this.channel = await this.connection.createChannel();
          this.logger.log(`Connected to RabbitMQ at ${url}`);
          return this.channel;
        } catch (error) {
          const reason = error instanceof Error ? error.message : String(error);

          if (attempt === this.maxConnectionAttempts) {
            throw error;
          }

          this.logger.warn(
            `RabbitMQ not ready yet (attempt ${attempt}/${this.maxConnectionAttempts}): ${reason}`,
          );
          await this.delay(this.retryDelayMs);
        }
      }

      throw new Error('RabbitMQ connection attempts exhausted');
    } finally {
      this.isConnecting = false;
    }
  }

  async setupTopology(): Promise<void> {
    if (this.topologyReady) {
      return;
    }

    const channel = await this.ensureConnected();

    await channel.assertQueue(QUEUE_NAMES.main, {
      durable: true,
      maxPriority: MAX_PRIORITY,
    });

    await channel.assertQueue(QUEUE_NAMES.retry, {
      durable: true,
      maxPriority: MAX_PRIORITY,
      deadLetterExchange: '',
      deadLetterRoutingKey: QUEUE_NAMES.main,
      messageTtl: RETRY_TTL_MS,
    });

    await channel.assertQueue(QUEUE_NAMES.dlq, {
      durable: true,
      maxPriority: MAX_PRIORITY,
    });

    this.topologyReady = true;
    this.logger.log('RabbitMQ topology is ready');
  }

  async setPrefetch(count: number): Promise<void> {
    const channel = await this.ensureConnected();
    await channel.prefetch(count);
  }

  async sendToQueue(
    queueName: string,
    payload: CustomerPayload,
    options: Options.Publish,
  ): Promise<void> {
    await this.setupTopology();

    const messageBuffer = Buffer.from(JSON.stringify(payload));
    this.channel!.sendToQueue(queueName, messageBuffer, options);
  }

  ack(message: ConsumeMessage): void {
    this.channel?.ack(message);
  }

  nack(message: ConsumeMessage, requeue = true): void {
    this.channel?.nack(message, false, requeue);
  }

  deserializeMessage(message: ConsumeMessage): CustomerPayload {
    return JSON.parse(message.content.toString()) as CustomerPayload;
  }

  getChannel(): Channel {
    if (!this.channel) {
      throw new Error('RabbitMQ channel has not been initialized');
    }

    return this.channel;
  }

  async onModuleDestroy(): Promise<void> {
    if (this.channel) {
      await this.channel.close();
    }

    if (this.connection) {
      await this.connection.close();
    }
  }

  private async delay(durationMs: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, durationMs));
  }
}
