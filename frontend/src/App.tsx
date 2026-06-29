import { useEffect, useState } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { GameScene } from './components/GameScene';
import { LiveLogsPanel } from './components/LiveLogsPanel';
import { MetricsPanel } from './components/MetricsPanel';
import { getUiText, localizeFrontendError, type Language } from './i18n';
import { useQueueSocket } from './queue-view/use-queue-socket';

function App() {
  const { snapshot, metrics, isLoading, error, api } = useQueueSocket();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [language, setLanguage] = useState<Language>(() => {
    const savedLanguage = window.localStorage.getItem('queue-simulator-language');
    return savedLanguage === 'pt' ? 'pt' : 'en';
  });
  const [hasActionError, setHasActionError] = useState(false);

  const copy = getUiText(language);
  const connectionError = localizeFrontendError(error, language);

  useEffect(() => {
    window.localStorage.setItem('queue-simulator-language', language);
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : 'en';
  }, [language]);

  const addCustomer = async (type: 'normal' | 'vip') => {
    setIsSubmitting(true);
    setHasActionError(false);

    try {
      await api.addCustomer(type);
    } catch {
      setHasActionError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="app-shell">
      <section className="hero panel">
        <div>
          <p className="eyebrow">{copy.hero.eyebrow}</p>
          <h1>{copy.hero.title}</h1>
          <p className="hero-copy">{copy.hero.copy}</p>
        </div>

        <div className="hero-side">
          <div className="language-switcher">
            <span className="language-switcher__label">{copy.hero.languageLabel}</span>
            <button
              className="language-toggle"
              onClick={() => setLanguage((currentLanguage) => (currentLanguage === 'en' ? 'pt' : 'en'))}
              type="button"
            >
              {copy.hero.languageButton}
            </button>
          </div>

          <div className="legend">
            {copy.hero.legend.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      </section>

      <ControlPanel
        copy={copy.controlPanel}
        isSubmitting={isSubmitting}
        onAddCustomer={() => addCustomer('normal')}
        onAddVipCustomer={() => addCustomer('vip')}
      />

      {(connectionError || hasActionError) && (
        <section className="panel status-panel error">
          <strong>{copy.status.title}</strong>
          <p>{hasActionError ? copy.errors.publish : connectionError}</p>
        </section>
      )}

      <section className="experience-grid">
        <GameScene copy={copy.scene} isLoading={isLoading} snapshot={snapshot} />
        <MetricsPanel copy={copy.metrics} metrics={metrics} />
      </section>

      <section className="dashboard-grid">
        <LiveLogsPanel copy={copy.logs} logs={snapshot.logs} />
      </section>
    </main>
  );
}

export default App;
