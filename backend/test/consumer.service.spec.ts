import { Test } from '@nestjs/testing';
import type { ConsumeMessage } from 'amqplib';
import { ConsumerService } from '../src/consumer/consumer.service';
import { DlqService } from '../src/dlq/dlq.service';
import { MetricsService } from '../src/metrics/metrics.service';
import { QueueStateService } from '../src/queue/queue-state.service';
import { RabbitmqService } from '../src/queue/rabbitmq.service';
import { RetryService } from '../src/retry/retry.service';
import { QueueGateway } from '../src/websocket/queue.gateway';

const createMessage = (): ConsumeMessage =>
  ({
    content: Buffer.from(
      JSON.stringify({
        id: 1,
        type: 'normal',
        priority: 1,
        retryCount: 0,
        createdAt: new Date().toISOString(),
        enqueuedAt: new Date().toISOString(),
        status: 'queued',
      }),
    ),
    fields: {} as ConsumeMessage['fields'],
    properties: {
      headers: {
        'x-retry-count': 0,
      },
    } as unknown as ConsumeMessage['properties'],
  }) as ConsumeMessage;

describe('ConsumerService', () => {
  let service: ConsumerService;
  let rabbitmqService: {
    deserializeMessage: jest.Mock;
    ack: jest.Mock;
  };
  let retryService: {
    getRetryCount: jest.Mock;
    getAttemptNumber: jest.Mock;
    shouldMoveToDlq: jest.Mock;
    requeueCustomer: jest.Mock;
  };

  beforeEach(async () => {
    rabbitmqService = {
      deserializeMessage: jest.fn((message: ConsumeMessage) => JSON.parse(message.content.toString())),
      ack: jest.fn(),
    };

    retryService = {
      getRetryCount: jest.fn(() => 0),
      getAttemptNumber: jest.fn(() => 1),
      shouldMoveToDlq: jest.fn(() => false),
      requeueCustomer: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ConsumerService,
        MetricsService,
        QueueStateService,
        QueueGateway,
        {
          provide: RabbitmqService,
          useValue: rabbitmqService,
        },
        {
          provide: RetryService,
          useValue: retryService,
        },
        {
          provide: DlqService,
          useValue: {
            moveToDlq: jest.fn(),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(ConsumerService);
    jest.spyOn(service, 'getProcessingDelayMs').mockReturnValue(0);
  });

  it('should process successfully', async () => {
    jest.spyOn(service, 'shouldFailProcessing').mockReturnValue(false);

    await service.handleMessage(createMessage());

    expect(rabbitmqService.ack).toHaveBeenCalledTimes(1);
    expect(retryService.requeueCustomer).not.toHaveBeenCalled();
  });

  it('should retry on failure', async () => {
    jest.spyOn(service, 'shouldFailProcessing').mockReturnValue(true);

    await service.handleMessage(createMessage());

    expect(retryService.requeueCustomer).toHaveBeenCalledTimes(1);
    expect(rabbitmqService.ack).toHaveBeenCalledTimes(1);
  });
});
