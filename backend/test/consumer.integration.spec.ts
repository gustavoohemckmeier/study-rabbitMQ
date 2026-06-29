import { Test } from '@nestjs/testing';
import { ConsumerService } from '../src/consumer/consumer.service';
import { DlqService } from '../src/dlq/dlq.service';
import { MetricsService } from '../src/metrics/metrics.service';
import { QUEUE_NAMES } from '../src/queue/queue.constants';
import { QueueStateService } from '../src/queue/queue-state.service';
import { RabbitmqService } from '../src/queue/rabbitmq.service';
import { RetryService } from '../src/retry/retry.service';
import { QueueGateway } from '../src/websocket/queue.gateway';

describe('ConsumerService integration', () => {
  it('should call consumer correctly', async () => {
    const consume = jest.fn().mockResolvedValue(undefined);
    const rabbitmqService = {
      setupTopology: jest.fn().mockResolvedValue(undefined),
      setPrefetch: jest.fn().mockResolvedValue(undefined),
      getChannel: jest.fn(() => ({
        consume,
      })),
      nack: jest.fn(),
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
          useValue: {},
        },
        {
          provide: DlqService,
          useValue: {},
        },
      ],
    }).compile();

    const consumerService = moduleRef.get(ConsumerService);
    await consumerService.onModuleInit();

    expect(rabbitmqService.setupTopology).toHaveBeenCalledTimes(1);
    expect(rabbitmqService.setPrefetch).toHaveBeenCalledWith(1);
    expect(consume).toHaveBeenCalledWith(
      QUEUE_NAMES.main,
      expect.any(Function),
      { noAck: false },
    );
  });
});
