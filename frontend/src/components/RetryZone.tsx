import type { CSSProperties } from 'react';
import type { UiText } from '../i18n';
import { RETRY_MARKERS } from '../queue-view/scene-layout';

interface RetryZoneProps {
  copy: UiText['scene'];
  retryCount: number;
}

export function RetryZone({ copy, retryCount }: RetryZoneProps) {
  return (
    <div className="zone-card zone-card--retry">
      <div className="scene-sign scene-sign--retry">
        <span>{copy.retryLabel}</span>
        <strong>{copy.retryingCount(retryCount)}</strong>
      </div>

      <div className="zone-card__hint">{copy.retryHint}</div>

      <div className="zone-card__floor zone-card__floor--retry">
        {RETRY_MARKERS.map((marker, index) => (
          <span
            className="zone-card__marker zone-card__marker--retry"
            key={`retry-marker-${index}`}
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

