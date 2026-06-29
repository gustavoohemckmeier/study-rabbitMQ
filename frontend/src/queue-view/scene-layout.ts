import type { CustomerType } from './types';

export interface ScenePoint {
  x: number;
  y: number;
}

export const ENTRY_POINT: ScenePoint = {
  x: 6,
  y: 66,
};

export const DESK_POINT: ScenePoint = {
  x: 77,
  y: 56,
};

export const EXIT_POINT: ScenePoint = {
  x: 97,
  y: 58,
};

export const QUEUE_MARKERS: ScenePoint[] = [
  { x: 60, y: 58 },
  { x: 52, y: 58 },
  { x: 44, y: 58 },
  { x: 36, y: 58 },
  { x: 56, y: 71 },
  { x: 48, y: 71 },
  { x: 40, y: 71 },
  { x: 32, y: 71 },
  { x: 52, y: 84 },
  { x: 44, y: 84 },
  { x: 36, y: 84 },
  { x: 28, y: 84 },
];

export const RETRY_MARKERS: ScenePoint[] = [
  { x: 15, y: 82 },
  { x: 23, y: 82 },
  { x: 31, y: 82 },
  { x: 19, y: 92 },
  { x: 27, y: 92 },
];

export const DLQ_MARKERS: ScenePoint[] = [
  { x: 76, y: 84 },
  { x: 84, y: 84 },
  { x: 76, y: 94 },
  { x: 84, y: 94 },
];

export function getQueuePosition(index: number, type: CustomerType): ScenePoint {
  const basePosition = QUEUE_MARKERS[index] ?? {
    x: 24 + (index % 4) * 8,
    y: 97 + Math.floor(index / 4) * 10,
  };

  if (type === 'vip') {
    return {
      x: basePosition.x + 1.4,
      y: basePosition.y - 1.6,
    };
  }

  return basePosition;
}

export function getRetryPosition(index: number, type: CustomerType): ScenePoint {
  const basePosition = RETRY_MARKERS[index] ?? {
    x: 11 + (index % 3) * 8,
    y: 102 + Math.floor(index / 3) * 10,
  };

  if (type === 'vip') {
    return {
      x: basePosition.x + 0.6,
      y: basePosition.y - 0.8,
    };
  }

  return basePosition;
}

export function getDlqPosition(index: number, type: CustomerType): ScenePoint {
  const basePosition = DLQ_MARKERS[index] ?? {
    x: 74 + (index % 2) * 8,
    y: 104 + Math.floor(index / 2) * 10,
  };

  if (type === 'vip') {
    return {
      x: basePosition.x + 0.3,
      y: basePosition.y - 0.5,
    };
  }

  return basePosition;
}
