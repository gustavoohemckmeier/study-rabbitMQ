import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import type { MetricsSnapshot, QueueSnapshot } from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

const emptySnapshot: QueueSnapshot = {
  mainQueue: [],
  retryQueue: [],
  dlqQueue: [],
  processing: null,
  logs: [],
};

const emptyMetrics: MetricsSnapshot = {
  processed: 0,
  failed: 0,
  retried: 0,
  dlq: 0,
};

export function useQueueSocket() {
  const [snapshot, setSnapshot] = useState<QueueSnapshot>(emptySnapshot);
  const [metrics, setMetrics] = useState<MetricsSnapshot>(emptyMetrics);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadInitialData = async () => {
      try {
        const [queueResponse, metricsResponse] = await Promise.all([
          fetch(`${API_URL}/queue/state`),
          fetch(`${API_URL}/metrics`),
        ]);

        if (!queueResponse.ok || !metricsResponse.ok) {
          throw new Error('Unable to fetch initial backend state');
        }

        const [queueData, metricsData] = await Promise.all([
          queueResponse.json() as Promise<QueueSnapshot>,
          metricsResponse.json() as Promise<MetricsSnapshot>,
        ]);

        if (!isMounted) {
          return;
        }

        setSnapshot(queueData);
        setMetrics(metricsData);
        setError(null);
      } catch (caughtError) {
        if (!isMounted) {
          return;
        }

        setError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Unknown frontend initialization error',
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadInitialData();

    const socket = io(API_URL, {
      transports: ['websocket'],
    });

    socket.on('queue.snapshot', (nextSnapshot: QueueSnapshot) => {
      setSnapshot(nextSnapshot);
    });

    socket.on('metrics.updated', (nextMetrics: MetricsSnapshot) => {
      setMetrics(nextMetrics);
    });

    socket.on('connect_error', () => {
      setError('WebSocket connection failed. Make sure the backend is running.');
    });

    return () => {
      isMounted = false;
      socket.disconnect();
    };
  }, []);

  const api = useMemo(
    () => ({
      addCustomer: async (type: 'normal' | 'vip') => {
        const endpoint = type === 'vip' ? '/customers/vip' : '/customers';
        const response = await fetch(`${API_URL}${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: type === 'vip' ? undefined : JSON.stringify({ type: 'normal' }),
        });

        if (!response.ok) {
          throw new Error(`Failed to add ${type} customer`);
        }
      },
    }),
    [],
  );

  return {
    snapshot,
    metrics,
    isLoading,
    error,
    api,
  };
}

