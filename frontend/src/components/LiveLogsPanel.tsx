import type { UiText } from '../i18n';

interface LiveLogsPanelProps {
  copy: UiText['logs'];
  logs: string[];
}

export function LiveLogsPanel({ copy, logs }: LiveLogsPanelProps) {
  return (
    <section className="panel log-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h3>{copy.title}</h3>
        </div>
      </div>

      <div className="log-list">
        {logs.length === 0 ? (
          <p className="empty-state">{copy.empty}</p>
        ) : (
          logs.map((logEntry) => (
            <code className="log-entry" key={logEntry}>
              {logEntry}
            </code>
          ))
        )}
      </div>
    </section>
  );
}
