import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import type { Server } from 'socket.io';
import type { MetricsSnapshot, QueueSnapshot } from '../queue/queue.types';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class QueueGateway {
  @WebSocketServer()
  private server?: Server;

  emitState(snapshot: QueueSnapshot): void {
    this.server?.emit('queue.snapshot', snapshot);
  }

  emitMetrics(metrics: MetricsSnapshot): void {
    this.server?.emit('metrics.updated', metrics);
  }
}

