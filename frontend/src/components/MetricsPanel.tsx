import type { UiText } from '../i18n';
import type { MetricsSnapshot } from '../queue-view/types';

interface MetricsPanelProps {
  copy: UiText['metrics'];
  metrics: MetricsSnapshot;
}

const metricKeys = ['processed', 'failed', 'retried', 'dlq'] as const;

export function MetricsPanel({ copy, metrics }: MetricsPanelProps) {
  return (
    <section className="panel metrics-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h3>{copy.title}</h3>
        </div>
      </div>

      <div className="metrics-grid">
        {metricKeys.map((metricKey) => (
          <article className="metric-card" key={metricKey}>
            <span>{copy.labels[metricKey]}</span>
            <strong>{metrics[metricKey]}</strong>
          </article>
        ))}
      </div>
    </section>
  );
}
