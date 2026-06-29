import { Module } from '@nestjs/common';
import { ConsumerService } from './consumer/consumer.service';
import { DlqService } from './dlq/dlq.service';
import { MetricsController } from './metrics/metrics.controller';
import { MetricsService } from './metrics/metrics.service';
import { ProducerController } from './producer/producer.controller';
import { ProducerService } from './producer/producer.service';
import { QueueStateController } from './queue/queue-state.controller';
import { QueueStateService } from './queue/queue-state.service';
import { RabbitmqService } from './queue/rabbitmq.service';
import { RetryService } from './retry/retry.service';
import { QueueGateway } from './websocket/queue.gateway';

@Module({
  imports: [],
  controllers: [ProducerController, MetricsController, QueueStateController],
  providers: [
    RabbitmqService,
    QueueStateService,
    QueueGateway,
    MetricsService,
    ProducerService,
    RetryService,
    DlqService,
    ConsumerService,
  ],
})
export class AppModule {}

