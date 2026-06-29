import type { CSSProperties } from 'react';
import type { UiText } from '../i18n';
import { QUEUE_MARKERS } from '../queue-view/scene-layout';

interface QueueLineProps {
  copy: UiText['scene'];
  waitingCount: number;
  isLoading: boolean;
}

export function QueueLine({ copy, waitingCount, isLoading }: QueueLineProps) {
  return (
    <div className="queue-line">
      <div className="scene-sign scene-sign--queue">
        <span>{copy.queueLabel}</span>
        <strong>{isLoading ? copy.loading : copy.waitingCount(waitingCount)}</strong>
      </div>

      <div className="queue-line__lanes">
        <div className="queue-line__rope queue-line__rope--top" />
        <div className="queue-line__rope queue-line__rope--bottom" />
        <div className="queue-line__vip">{copy.vipLane}</div>
      </div>

      {QUEUE_MARKERS.map((marker, index) => (
        <span
          className="queue-line__marker"
          key={`queue-marker-${index}`}
          style={
            {
              '--scene-x': marker.x,
              '--scene-y': marker.y,
            } as CSSProperties
          }
          title={copy.legend[1]}
        />
      ))}

      {waitingCount > QUEUE_MARKERS.length && (
        <span className="queue-line__overflow">+{waitingCount - QUEUE_MARKERS.length}</span>
      )}
    </div>
  );
}

