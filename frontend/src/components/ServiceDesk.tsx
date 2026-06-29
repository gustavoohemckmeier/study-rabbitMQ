import type { UiText } from '../i18n';
import type { Customer } from '../queue-view/types';
import type { SimulationSpeed } from '../queue-view/use-scene-actors';

interface ServiceDeskProps {
  copy: UiText['scene'];
  processingCustomer: Customer | null;
  speed: SimulationSpeed;
}

export function ServiceDesk({ copy, processingCustomer, speed }: ServiceDeskProps) {
  return (
    <div className={processingCustomer ? `service-desk service-desk--busy speed-${speed}` : 'service-desk'}>
      <div className="scene-sign scene-sign--desk">
        <span>{copy.deskLabel}</span>
        <strong>
          {processingCustomer ? copy.processing(processingCustomer.id) : copy.waiting}
        </strong>
      </div>

      {/* In the simulation, stepping up to the counter means the consumer has taken the message. */}
      <div className="service-desk__counter" />
      <div className="service-desk__monitor" />
      <div className="service-desk__queue-slip" />
      <div className="service-desk__loader">
        <span className="service-desk__loader-bar" />
      </div>

      <div className="service-desk__clerk">
        <span className="service-desk__clerk-head" />
        <span className="service-desk__clerk-hair" />
        <span className="service-desk__clerk-body" />
        <span className="service-desk__clerk-arm service-desk__clerk-arm--left" />
        <span className="service-desk__clerk-arm service-desk__clerk-arm--right" />
      </div>

      <div className="service-desk__speech">
        {processingCustomer ? copy.ackSpeech : copy.readySpeech}
      </div>
    </div>
  );
}
