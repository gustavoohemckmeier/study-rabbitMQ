import { Body, Controller, Post } from '@nestjs/common';
import { ProducerService } from './producer.service';

@Controller()
export class ProducerController {
  constructor(private readonly producerService: ProducerService) {}

  @Post('customers')
  async addCustomer(@Body('type') type?: 'normal' | 'vip') {
    const customer = await this.producerService.createCustomer(type === 'vip' ? 'vip' : 'normal');
    return { customer };
  }

  @Post('customers/vip')
  async addVipCustomer() {
    const customer = await this.producerService.createCustomer('vip');
    return { customer };
  }
}

