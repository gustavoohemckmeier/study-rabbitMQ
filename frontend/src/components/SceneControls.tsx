import type { UiText } from '../i18n';
import type { SimulationSpeed } from '../queue-view/use-scene-actors';

interface SceneControlsProps {
  copy: UiText['scene']['controls'];
  speed: SimulationSpeed;
  onSpeedChange: (speed: SimulationSpeed) => void;
}

const speedOptions: SimulationSpeed[] = ['slow', 'normal', 'fast'];

export function SceneControls({ copy, speed, onSpeedChange }: SceneControlsProps) {
  const labels = {
    slow: copy.slow,
    normal: copy.normal,
    fast: copy.fast,
  };

  return (
    <div className="scene-controls">
      <span className="scene-controls__label">{copy.title}</span>

      <div className="scene-controls__buttons">
        {speedOptions.map((speedOption) => (
          <button
            className={speedOption === speed ? 'scene-speed active' : 'scene-speed'}
            key={speedOption}
            onClick={() => onSpeedChange(speedOption)}
            type="button"
          >
            {labels[speedOption]}
          </button>
        ))}
      </div>
    </div>
  );
}

