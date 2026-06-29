import { Test } from '@nestjs/testing';
import { ProducerService } from '../src/producer/producer.service';
import { QUEUE_NAMES } from '../src/queue/queue.constants';
import { QueueStateService } from '../src/queue/queue-state.service';
import { RabbitmqService } from '../src/queue/rabbitmq.service';
import { QueueGateway } from '../src/websocket/queue.gateway';

describe('ProducerService integration', () => {
  it('should send message to queue', async () => {
    const sendToQueue = jest.fn();

    const moduleRef = await Test.createTestingModule({
      providers: [
        ProducerService,
        QueueStateService,
        QueueGateway,
        {
          provide: RabbitmqService,
          useValue: {
            sendToQueue,
          },
        },
      ],
    }).compile();

    const producerService = moduleRef.get(ProducerService);

    await producerService.createCustomer('normal');

    expect(sendToQueue).toHaveBeenCalledWith(
      QUEUE_NAMES.main,
      expect.objectContaining({
        id: 1,
        type: 'normal',
      }),
      expect.objectContaining({
        priority: 1,
      }),
    );
  });
});
