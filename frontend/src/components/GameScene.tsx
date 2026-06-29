import { useState } from 'react';
import type { UiText } from '../i18n';
import type { QueueSnapshot } from '../queue-view/types';
import {
  useSceneActors,
  type SimulationSpeed,
} from '../queue-view/use-scene-actors';
import { CustomerSprite } from './CustomerSprite';
import { DLQZone } from './DLQZone';
import { QueueLine } from './QueueLine';
import { RetryZone } from './RetryZone';
import { SceneControls } from './SceneControls';
import { ServiceDesk } from './ServiceDesk';

interface GameSceneProps {
  copy: UiText['scene'];
  snapshot: QueueSnapshot;
  isLoading: boolean;
}

export function GameScene({ copy, snapshot, isLoading }: GameSceneProps) {
  const [speed, setSpeed] = useState<SimulationSpeed>('normal');
  const actors = useSceneActors(snapshot, speed);

  return (
    <section className="panel scene-panel">
      <div className="scene-heading">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h3>{copy.title}</h3>
          <p className="scene-subtitle">{copy.subtitle}</p>
        </div>

        <div className="scene-heading__aside">
          <div className="scene-status">
            <span className="scene-status__label">{copy.activeWorker}</span>
            <strong>
              {snapshot.processing
                ? copy.consumerBusy(snapshot.processing.id)
                : copy.consumerIdle}
            </strong>
            <span className="count-pill">{copy.queueCount(snapshot.mainQueue.length)}</span>
          </div>

          <SceneControls copy={copy.controls} onSpeedChange={setSpeed} speed={speed} />
        </div>
      </div>

      <div className={`game-scene speed-${speed}`}>
        <div className="game-scene__wall">
          <div className="game-scene__poster game-scene__poster--left">
            {copy.posters.publish}
          </div>
          <div className="game-scene__poster game-scene__poster--right">
            {copy.posters.flow}
          </div>
          <div className="game-scene__window" />
          <div className="game-scene__shelf" />
        </div>

        <div className="game-scene__floor-tiles" />

        <div className="game-scene__door">
          <span>{copy.door}</span>
        </div>

        <div className="game-scene__path game-scene__path--publish" />
        <div className="game-scene__path game-scene__path--queue" />
        <div className="game-scene__path game-scene__path--exit" />

        <div className="scene-flow-note scene-flow-note--publish">{copy.flowNotes.publish}</div>
        <div className="scene-flow-note scene-flow-note--queue">{copy.flowNotes.queue}</div>
        <div className="scene-flow-note scene-flow-note--ack">{copy.flowNotes.ack}</div>

        <QueueLine copy={copy} isLoading={isLoading} waitingCount={snapshot.mainQueue.length} />
        <ServiceDesk copy={copy} processingCustomer={snapshot.processing} speed={speed} />
        <RetryZone copy={copy} retryCount={snapshot.retryQueue.length} />
        <DLQZone copy={copy} dlqCount={snapshot.dlqQueue.length} />

        <div className="game-scene__actors-layer">
          {actors.map((actor) => (
            <CustomerSprite actor={actor} key={actor.key} />
          ))}
        </div>
      </div>

      <div className="scene-legend">
        {copy.legend.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
    </section>
  );
}

