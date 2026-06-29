export const QUEUE_NAMES = {
  main: 'queue.main',
  retry: 'queue.retry',
  dlq: 'queue.dlq',
} as const;

export const RETRY_HEADER = 'x-retry-count';
export const MAX_RETRIES = 3;
export const MAX_PRIORITY = 10;
export const VIP_PRIORITY = 9;
export const NORMAL_PRIORITY = 1;
export const RETRY_TTL_MS = 5000;

