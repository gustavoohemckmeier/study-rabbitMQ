import type { UiText } from '../i18n';

interface ControlPanelProps {
  copy: UiText['controlPanel'];
  isSubmitting: boolean;
  onAddCustomer: () => Promise<void>;
  onAddVipCustomer: () => Promise<void>;
}

export function ControlPanel({
  copy,
  isSubmitting,
  onAddCustomer,
  onAddVipCustomer,
}: ControlPanelProps) {
  return (
    <section className="panel control-panel">
      <div>
        <p className="eyebrow">{copy.eyebrow}</p>
        <h2>{copy.title}</h2>
        <p className="panel-copy">{copy.copy}</p>
      </div>

      <div className="button-row">
        <button
          className="action-button normal"
          disabled={isSubmitting}
          onClick={() => void onAddCustomer()}
        >
          {copy.addCustomer}
        </button>

        <button
          className="action-button vip"
          disabled={isSubmitting}
          onClick={() => void onAddVipCustomer()}
        >
          {copy.addVipCustomer}
        </button>
      </div>
    </section>
  );
}
