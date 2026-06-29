import { useEffect, useMemo, useRef, useState } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import {
  DESK_POINT,
  EXIT_POINT,
  getDlqPosition,
  getQueuePosition,
  getRetryPosition,
} from './scene-layout';
import type { Customer, QueueSnapshot } from './types';

export type SimulationSpeed = 'slow' | 'normal' | 'fast';

type SceneZone = 'queue' | 'processing' | 'retry' | 'dlq' | 'leaving';
type SceneMood = 'idle' | 'warning' | 'success' | 'sad';
type SceneMotion =
  | 'idle'
  | 'queueing'
  | 'entering'
  | 'to-desk'
  | 'processing'
  | 'to-retry'
  | 'returning'
  | 'to-dlq'
  | 'leaving';

export interface SceneActor {
  key: string;
  customer: Customer;
  zone: SceneZone;
  mood: SceneMood;
  motion: SceneMotion;
  position: {
    x: number;
    y: number;
  };
  moveDurationMs: number;
  moveDelayMs: number;
  stepCount: number;
  isHighlighted: boolean;
}

interface LeavingActor {
  key: string;
  customer: Customer;
}

const SPEED_FACTORS: Record<SimulationSpeed, number> = {
  slow: 1.35,
  normal: 1,
  fast: 0.72,
};

export function useSceneActors(
  snapshot: QueueSnapshot,
  speed: SimulationSpeed,
): SceneActor[] {
  const previousSnapshotRef = useRef<QueueSnapshot | null>(null);
  const previousSignatureRef = useRef('');
  const timeoutIdsRef = useRef<number[]>([]);

  const [enteringIds, setEnteringIds] = useState<Record<number, true>>({});
  const [returningIds, setReturningIds] = useState<Record<number, true>>({});
  const [deskTransferIds, setDeskTransferIds] = useState<Record<number, true>>({});
  const [retryTransferIds, setRetryTransferIds] = useState<Record<number, true>>({});
  const [dlqTransferIds, setDlqTransferIds] = useState<Record<number, true>>({});
  const [warningIds, setWarningIds] = useState<Record<number, true>>({});
  const [leavingActors, setLeavingActors] = useState<LeavingActor[]>([]);

  useEffect(() => {
    return () => {
      for (const timeoutId of timeoutIdsRef.current) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  useEffect(() => {
    const signature = getSnapshotSignature(snapshot);

    if (signature === previousSignatureRef.current) {
      return;
    }

    previousSignatureRef.current = signature;

    const previousSnapshot = previousSnapshotRef.current;
    const speedFactor = SPEED_FACTORS[speed];

    if (!previousSnapshot) {
      previousSnapshotRef.current = snapshot;
      return;
    }

    const currentIds = getAllIds(snapshot);

    for (const customer of snapshot.mainQueue) {
      if (!hasCustomer(previousSnapshot, customer.id)) {
        markTransient(customer.id, setEnteringIds, scaleDuration(1450, speedFactor), timeoutIdsRef);
      }

      if (previousSnapshot.retryQueue.some((retryCustomer) => retryCustomer.id === customer.id)) {
        markTransient(customer.id, setReturningIds, scaleDuration(1550, speedFactor), timeoutIdsRef);
      }
    }

    if (snapshot.processing) {
      const currentProcessingId = snapshot.processing.id;
      const cameFromQueue = previousSnapshot.mainQueue.some(
        (customer) => customer.id === currentProcessingId,
      );
      const cameFromRetry = previousSnapshot.retryQueue.some(
        (customer) => customer.id === currentProcessingId,
      );

      if (cameFromQueue || cameFromRetry) {
        markTransient(
          currentProcessingId,
          setDeskTransferIds,
          scaleDuration(950, speedFactor),
          timeoutIdsRef,
        );
      }
    }

    if (previousSnapshot.processing) {
      const processingId = previousSnapshot.processing.id;
      const movedToRetry = snapshot.retryQueue.some((customer) => customer.id === processingId);
      const movedToDlq = snapshot.dlqQueue.some((customer) => customer.id === processingId);

      if (movedToRetry) {
        markTransient(processingId, setWarningIds, scaleDuration(1450, speedFactor), timeoutIdsRef);
        markTransient(
          processingId,
          setRetryTransferIds,
          scaleDuration(1225, speedFactor),
          timeoutIdsRef,
        );
      }

      if (movedToDlq) {
        markTransient(processingId, setWarningIds, scaleDuration(1650, speedFactor), timeoutIdsRef);
        markTransient(
          processingId,
          setDlqTransferIds,
          scaleDuration(1500, speedFactor),
          timeoutIdsRef,
        );
      }

      // When a customer disappears after processing, the ACK path is visualized by walking out.
      if (!currentIds.has(processingId)) {
        createLeavingActor(
          previousSnapshot.processing,
          setLeavingActors,
          timeoutIdsRef,
          scaleDuration(1150, speedFactor),
        );
      }
    }

    previousSnapshotRef.current = snapshot;
  }, [snapshot, speed]);

  return useMemo(() => {
    const queueActors = snapshot.mainQueue.map((customer, index) =>
      buildActor({
        customer,
        zone: 'queue',
        mood: warningIds[customer.id] ? 'warning' : 'idle',
        motion: resolveQueueMotion({
          isEntering: Boolean(enteringIds[customer.id]),
          isReturning: Boolean(returningIds[customer.id]),
        }),
        position: getQueuePosition(index, customer.type),
        speed,
        orderIndex: index,
        isHighlighted: false,
      }),
    );

    const retryActors = snapshot.retryQueue.map((customer, index) =>
      buildActor({
        customer,
        zone: 'retry',
        mood: warningIds[customer.id] ? 'warning' : 'idle',
        motion: retryTransferIds[customer.id] ? 'to-retry' : 'idle',
        position: getRetryPosition(index, customer.type),
        speed,
        orderIndex: index,
        isHighlighted: false,
      }),
    );

    const dlqActors = snapshot.dlqQueue.map((customer, index) =>
      buildActor({
        customer,
        zone: 'dlq',
        mood: 'sad',
        motion: dlqTransferIds[customer.id] ? 'to-dlq' : 'idle',
        position: getDlqPosition(index, customer.type),
        speed,
        orderIndex: index,
        isHighlighted: false,
      }),
    );

    const processingActors = snapshot.processing
      ? [
          buildActor({
            customer: snapshot.processing,
            zone: 'processing',
            mood: 'idle',
            motion: deskTransferIds[snapshot.processing.id] ? 'to-desk' : 'processing',
            position: DESK_POINT,
            speed,
            orderIndex: 0,
            isHighlighted: true,
          }),
        ]
      : [];

    const exitingActors = leavingActors.map((leavingActor) =>
      buildActor({
        customer: leavingActor.customer,
        zone: 'leaving',
        mood: 'success',
        motion: 'leaving',
        position: EXIT_POINT,
        speed,
        orderIndex: 0,
        isHighlighted: false,
        key: leavingActor.key,
      }),
    );

    return [...queueActors, ...retryActors, ...dlqActors, ...processingActors, ...exitingActors];
  }, [
    deskTransferIds,
    dlqTransferIds,
    enteringIds,
    leavingActors,
    retryTransferIds,
    returningIds,
    snapshot,
    speed,
    warningIds,
  ]);
}

function getSnapshotSignature(snapshot: QueueSnapshot): string {
  return JSON.stringify({
    mainQueue: snapshot.mainQueue.map((customer) => customer.id),
    retryQueue: snapshot.retryQueue.map((customer) => customer.id),
    dlqQueue: snapshot.dlqQueue.map((customer) => customer.id),
    processing: snapshot.processing?.id ?? null,
  });
}

function getAllIds(snapshot: QueueSnapshot): Set<number> {
  return new Set([
    ...snapshot.mainQueue.map((customer) => customer.id),
    ...snapshot.retryQueue.map((customer) => customer.id),
    ...snapshot.dlqQueue.map((customer) => customer.id),
    ...(snapshot.processing ? [snapshot.processing.id] : []),
  ]);
}

function hasCustomer(snapshot: QueueSnapshot, customerId: number): boolean {
  return (
    snapshot.mainQueue.some((customer) => customer.id === customerId) ||
    snapshot.retryQueue.some((customer) => customer.id === customerId) ||
    snapshot.dlqQueue.some((customer) => customer.id === customerId) ||
    snapshot.processing?.id === customerId
  );
}

function buildActor({
  customer,
  zone,
  mood,
  motion,
  position,
  speed,
  orderIndex,
  isHighlighted,
  key,
}: {
  customer: Customer;
  zone: SceneZone;
  mood: SceneMood;
  motion: SceneMotion;
  position: {
    x: number;
    y: number;
  };
  speed: SimulationSpeed;
  orderIndex: number;
  isHighlighted: boolean;
  key?: string;
}): SceneActor {
  const speedFactor = SPEED_FACTORS[speed];
  const vipMultiplier = customer.type === 'vip' ? 0.86 : 1;
  const queueDelay = zone === 'queue' ? Math.min(orderIndex * 70, 280) : Math.min(orderIndex * 45, 180);
  const motionDuration = getMotionDuration(motion, zone);

  return {
    key: key ?? `customer-${customer.id}`,
    customer,
    zone,
    mood,
    motion,
    position,
    moveDurationMs: Math.round(motionDuration * speedFactor * vipMultiplier),
    moveDelayMs: Math.round(queueDelay * speedFactor),
    stepCount: getStepCount(motion),
    isHighlighted,
  };
}

function getMotionDuration(motion: SceneMotion, zone: SceneZone): number {
  if (motion === 'entering') {
    return 1350;
  }

  if (motion === 'to-desk') {
    return 950;
  }

  if (motion === 'to-retry') {
    return 1100;
  }

  if (motion === 'returning') {
    return 1250;
  }

  if (motion === 'to-dlq') {
    return 1450;
  }

  if (motion === 'leaving') {
    return 1150;
  }

  if (zone === 'dlq') {
    return 980;
  }

  return 850;
}

function getStepCount(motion: SceneMotion): number {
  if (motion === 'to-dlq' || motion === 'returning' || motion === 'entering') {
    return 10;
  }

  if (motion === 'to-desk' || motion === 'to-retry' || motion === 'leaving') {
    return 8;
  }

  return 6;
}

function resolveQueueMotion({
  isEntering,
  isReturning,
}: {
  isEntering: boolean;
  isReturning: boolean;
}): SceneMotion {
  if (isEntering) {
    return 'entering';
  }

  if (isReturning) {
    return 'returning';
  }

  return 'queueing';
}

function scaleDuration(durationMs: number, speedFactor: number): number {
  return Math.round(durationMs * speedFactor);
}

function markTransient(
  customerId: number,
  setState: Dispatch<SetStateAction<Record<number, true>>>,
  durationMs: number,
  timeoutIdsRef: MutableRefObject<number[]>,
): void {
  setState((currentState) => ({
    ...currentState,
    [customerId]: true,
  }));

  const timeoutId = window.setTimeout(() => {
    setState((currentState) => {
      const nextState = { ...currentState };
      delete nextState[customerId];
      return nextState;
    });
  }, durationMs);

  timeoutIdsRef.current.push(timeoutId);
}

function createLeavingActor(
  customer: Customer,
  setLeavingActors: Dispatch<SetStateAction<LeavingActor[]>>,
  timeoutIdsRef: MutableRefObject<number[]>,
  durationMs: number,
): void {
  const leavingKey = `leaving-${customer.id}-${Date.now()}`;

  setLeavingActors((currentActors) => [
    ...currentActors,
    {
      key: leavingKey,
      customer,
    },
  ]);

  const timeoutId = window.setTimeout(() => {
    setLeavingActors((currentActors) =>
      currentActors.filter((actor) => actor.key !== leavingKey),
    );
  }, durationMs);

  timeoutIdsRef.current.push(timeoutId);
}
