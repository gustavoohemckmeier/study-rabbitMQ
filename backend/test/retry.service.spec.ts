import { Test } from '@nestjs/testing';
import { MetricsService } from '../src/metrics/metrics.service';
import { QueueStateService } from '../src/queue/queue-state.service';
import { RabbitmqService } from '../src/queue/rabbitmq.service';
import { RetryService } from '../src/retry/retry.service';
import { QueueGateway } from '../src/websocket/queue.gateway';

describe('RetryService', () => {
  let service: RetryService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        RetryService,
        MetricsService,
        QueueStateService,
        QueueGateway,
        {
          provide: RabbitmqService,
          useValue: {
            sendToQueue: jest.fn(),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(RetryService);
  });

  it('should move message to DLQ after 3 retries', () => {
    expect(service.shouldMoveToDlq(3)).toBe(true);
    expect(service.shouldMoveToDlq(2)).toBe(false);
  });

  it('should increment retry count', () => {
    expect(service.incrementRetryCount(0)).toBe(1);
    expect(service.incrementRetryCount(2)).toBe(3);
  });
});

