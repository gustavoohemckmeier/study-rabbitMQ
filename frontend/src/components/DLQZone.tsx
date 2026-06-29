import type { CSSProperties } from 'react';
import type { UiText } from '../i18n';
import { DLQ_MARKERS } from '../queue-view/scene-layout';

interface DLQZoneProps {
  copy: UiText['scene'];
  dlqCount: number;
}

export function DLQZone({ copy, dlqCount }: DLQZoneProps) {
  return (
    <div className="zone-card zone-card--dlq">
      <div className="scene-sign scene-sign--dlq">
        <span>{copy.dlqLabel}</span>
        <strong>{copy.failedCount(dlqCount)}</strong>
      </div>

      <div className="zone-card__hint">{copy.dlqHint}</div>

      <div className="zone-card__floor zone-card__floor--dlq">
        <div className="zone-card__warning">DLQ</div>

        {DLQ_MARKERS.map((marker, index) => (
          <span
            className="zone-card__marker zone-card__marker--dlq"
            key={`dlq-marker-${index}`}
            style={
              {
                '--scene-x': marker.x,
                '--scene-y': marker.y,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}

