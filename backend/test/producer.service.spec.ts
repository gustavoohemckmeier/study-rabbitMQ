import { Test } from '@nestjs/testing';
import { ProducerService } from '../src/producer/producer.service';
import { QueueStateService } from '../src/queue/queue-state.service';
import { RabbitmqService } from '../src/queue/rabbitmq.service';
import { QueueGateway } from '../src/websocket/queue.gateway';

describe('ProducerService', () => {
  let service: ProducerService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        ProducerService,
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

    service = moduleRef.get(ProducerService);
  });

  it('should prioritize VIP customers', () => {
    expect(service.getPriority('vip')).toBeGreaterThan(service.getPriority('normal'));
  });
});

