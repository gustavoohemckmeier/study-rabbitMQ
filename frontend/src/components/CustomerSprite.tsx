import type { CSSProperties } from 'react';
import type { SceneActor } from '../queue-view/use-scene-actors';

interface CustomerSpriteProps {
  actor: SceneActor;
}

export function CustomerSprite({ actor }: CustomerSpriteProps) {
  const actorStyle = {
    '--scene-x': `${actor.position.x}%`,
    '--scene-y': `${actor.position.y}%`,
    '--move-duration': `${actor.moveDurationMs}ms`,
    '--move-delay': `${actor.moveDelayMs}ms`,
    '--step-count': actor.stepCount,
  } as CSSProperties;

  const bubbleText = getBubbleText(actor);

  return (
    <article
      className={[
        'customer-sprite',
        `zone-${actor.zone}`,
        `type-${actor.customer.type}`,
        `mood-${actor.mood}`,
        `motion-${actor.motion}`,
        actor.isHighlighted ? 'is-highlighted' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={actorStyle}
    >
      {bubbleText && <span className="customer-sprite__bubble">{bubbleText}</span>}

      <div className="customer-sprite__shadow" />

      <div className="customer-sprite__sprite">
        {actor.customer.type === 'vip' && <span className="customer-sprite__crown" />}
        <span className="customer-sprite__head" />
        <span className="customer-sprite__hair" />
        <span className="customer-sprite__eye customer-sprite__eye--left" />
        <span className="customer-sprite__eye customer-sprite__eye--right" />
        <span className="customer-sprite__body" />
        <span className="customer-sprite__arm customer-sprite__arm--left" />
        <span className="customer-sprite__arm customer-sprite__arm--right" />
        <span className="customer-sprite__leg customer-sprite__leg--left" />
        <span className="customer-sprite__leg customer-sprite__leg--right" />
      </div>

      <span className="customer-sprite__tag">
        #{actor.customer.id}
        {actor.customer.retryCount > 0 ? ` r${actor.customer.retryCount}` : ''}
      </span>

      {actor.motion === 'leaving' && <span className="customer-sprite__reward">+💰</span>}
    </article>
  );
}

function getBubbleText(actor: SceneActor): string | null {
  if (actor.motion === 'processing' || actor.motion === 'to-desk') {
    return '...';
  }

  if (actor.motion === 'to-retry' || actor.motion === 'returning') {
    return '?!';
  }

  if (actor.motion === 'to-dlq' || actor.zone === 'dlq') {
    return '💀';
  }

  if (actor.motion === 'leaving') {
    return '✔';
  }

  if (actor.customer.type === 'vip') {
    return 'VIP';
  }

  return null;
}

