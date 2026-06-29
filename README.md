# Queue Simulator

Simple full-stack RabbitMQ demo built to make queue concepts visible:

- `backend/`: NestJS producer, consumer, retry flow, DLQ flow, metrics, WebSocket updates
- `frontend/`: React dashboard that visualizes the main queue, current processing, retry lane, and DLQ
- `docker-compose.yml`: RabbitMQ with the management UI

## Concepts Demonstrated

- Basic queue: `queue.main`
- Priority queue: VIP customers publish with higher message priority
- Consumer worker: one message at a time with manual `ACK`
- Retry queue: `queue.retry` with TTL
- Dead letter queue: `queue.dlq` after 3 retries
- Real-time updates: WebSocket snapshots for the UI

## Step-by-Step Backend Setup

### 1. RabbitMQ topology

Defined in [backend/src/queue/queue.constants.ts](/home/gustavo/Projetos/teste-rabbitMQ/backend/src/queue/queue.constants.ts) and [backend/src/queue/rabbitmq.service.ts](/home/gustavo/Projetos/teste-rabbitMQ/backend/src/queue/rabbitmq.service.ts):

- `queue.main`
- `queue.retry`
- `queue.dlq`
- retry TTL: `5000ms`
- max retries: `3`

### 2. Producer

See [backend/src/producer/producer.service.ts](/home/gustavo/Projetos/teste-rabbitMQ/backend/src/producer/producer.service.ts).

- `POST /customers` publishes a normal customer
- `POST /customers/vip` publishes a VIP customer
- VIP customers use a higher RabbitMQ priority value

### 3. Consumer

See [backend/src/consumer/consumer.service.ts](/home/gustavo/Projetos/teste-rabbitMQ/backend/src/consumer/consumer.service.ts).

- consumes from `queue.main`
- `prefetch(1)` keeps the worker to one message at a time
- simulates a `1-3s` processing delay
- randomly fails about `20%` of the time
- uses manual `ack` and `nack`

### 4. Retry and DLQ

See [backend/src/retry/retry.service.ts](/home/gustavo/Projetos/teste-rabbitMQ/backend/src/retry/retry.service.ts) and [backend/src/dlq/dlq.service.ts](/home/gustavo/Projetos/teste-rabbitMQ/backend/src/dlq/dlq.service.ts).

- retry count is stored in the `x-retry-count` header
- failed messages go to `queue.retry`
- after TTL, RabbitMQ dead-letters them back to `queue.main`
- after 3 retries, messages are published to `queue.dlq`

### 5. Metrics and UI state

- `GET /metrics`: [backend/src/metrics/metrics.controller.ts](/home/gustavo/Projetos/teste-rabbitMQ/backend/src/metrics/metrics.controller.ts)
- `GET /queue/state`: [backend/src/queue/queue-state.controller.ts](/home/gustavo/Projetos/teste-rabbitMQ/backend/src/queue/queue-state.controller.ts)
- WebSocket gateway: [backend/src/websocket/queue.gateway.ts](/home/gustavo/Projetos/teste-rabbitMQ/backend/src/websocket/queue.gateway.ts)

## Frontend Notes

The React app lives in [frontend/src/App.tsx](/home/gustavo/Projetos/teste-rabbitMQ/frontend/src/App.tsx) and listens to:

- `queue.snapshot`
- `metrics.updated`

Visuals:

- `🧍` normal customer
- `⭐` VIP customer
- `😵` retry queue
- `💀` dead letter queue

## Run It

1. Install dependencies:

```bash
pnpm install
```

2. Start RabbitMQ:

```bash
docker compose up -d
```

3. Start backend and frontend:

```bash
pnpm dev
```

4. Open:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`
- RabbitMQ Management UI: `http://localhost:15672`

Default RabbitMQ credentials:

- username: `guest`
- password: `guest`

## Tests

Backend tests use Jest:

```bash
pnpm --filter backend test
```

Current coverage focus:

- retry count increments
- DLQ threshold after 3 retries
- VIP priority
- consumer success path
- consumer retry path
- producer publish integration with mocked RabbitMQ
- consumer bootstrap integration with mocked RabbitMQ
