import { Controller, Get } from '@nestjs/common';
import { QueueStateService } from './queue-state.service';

@Controller('queue')
export class QueueStateController {
  constructor(private readonly queueStateService: QueueStateService) {}

  @Get('state')
  getState() {
    return this.queueStateService.getSnapshot();
  }
}

