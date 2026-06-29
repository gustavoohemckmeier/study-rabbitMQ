export type Language = 'en' | 'pt';

export interface UiText {
  hero: {
    eyebrow: string;
    title: string;
    copy: string;
    languageLabel: string;
    languageButton: string;
    legend: [string, string, string, string];
  };
  controlPanel: {
    eyebrow: string;
    title: string;
    copy: string;
    addCustomer: string;
    addVipCustomer: string;
  };
  status: {
    title: string;
  };
  scene: {
    eyebrow: string;
    title: string;
    subtitle: string;
    queueCount: (count: number) => string;
    consumerBusy: (id: number) => string;
    consumerIdle: string;
    activeWorker: string;
    controls: {
      title: string;
      slow: string;
      normal: string;
      fast: string;
    };
    posters: {
      publish: string;
      flow: string;
    };
    door: string;
    queueLabel: string;
    loading: string;
    waitingCount: (count: number) => string;
    deskLabel: string;
    processing: (id: number) => string;
    waiting: string;
    ackSpeech: string;
    readySpeech: string;
    retryLabel: string;
    retryingCount: (count: number) => string;
    dlqLabel: string;
    failedCount: (count: number) => string;
    retryHint: string;
    dlqHint: string;
    vipLane: string;
    flowNotes: {
      publish: string;
      queue: string;
      ack: string;
    };
    legend: [string, string, string, string, string];
  };
  metrics: {
    eyebrow: string;
    title: string;
    labels: {
      processed: string;
      failed: string;
      retried: string;
      dlq: string;
    };
  };
  logs: {
    eyebrow: string;
    title: string;
    empty: string;
  };
  errors: {
    publish: string;
    fetchState: string;
    init: string;
    socket: string;
    addNormal: string;
    addVip: string;
  };
}

const uiText: Record<Language, UiText> = {
  en: {
    hero: {
      eyebrow: 'RabbitMQ Learning Project',
      title: 'Queue Simulator',
      copy:
        'Watch FIFO processing, VIP priority, retries, and dead-letter routing play out as little customers flow through a service desk.',
      languageLabel: 'Language',
      languageButton: 'PT-BR',
      legend: ['Normal customer', 'VIP customer', 'Retry lane', 'DLQ corner'],
    },
    controlPanel: {
      eyebrow: 'Interactive Producer',
      title: 'Spawn customers into RabbitMQ',
      copy:
        'Each button click publishes a message. VIP customers use RabbitMQ message priority so they can jump ahead in the queue.',
      addCustomer: 'Add Customer',
      addVipCustomer: 'Add VIP Customer ⭐',
    },
    status: {
      title: 'Connection note',
    },
    scene: {
      eyebrow: 'Pixel Service Desk',
      title: 'Visual RabbitMQ flow',
      subtitle: 'A tiny queue game powered by live RabbitMQ events',
      queueCount: (count) => `${count} in queue`,
      consumerBusy: (id) => `consumer busy #${id}`,
      consumerIdle: 'consumer idle',
      activeWorker: 'Active worker',
      controls: {
        title: 'Simulation pace',
        slow: 'Slow',
        normal: 'Normal',
        fast: 'Fast',
      },
      posters: {
        publish: 'publish',
        flow: 'ack / retry / dlq',
      },
      door: 'new messages',
      queueLabel: 'queue.main',
      loading: 'loading...',
      waitingCount: (count) => `${count} waiting`,
      deskLabel: 'consumer',
      processing: (id) => `processing #${id}`,
      waiting: 'waiting',
      ackSpeech: 'Manual ACK on success',
      readySpeech: 'Ready for next message',
      retryLabel: 'queue.retry',
      retryingCount: (count) => `${count} retrying`,
      dlqLabel: 'queue.dlq',
      failedCount: (count) => `${count} failed`,
      retryHint: 'Failed customers wait here, then walk back after the retry delay.',
      dlqHint: 'Messages that exceed the retry limit slowly drift into the failure zone.',
      vipLane: 'VIP skip lane',
      flowNotes: {
        publish: 'Publish',
        queue: 'queue.main',
        ack: 'ACK exit',
      },
      legend: [
        'Enter left = message published',
        'Center queue = waiting in RabbitMQ',
        'Counter = consumer processing',
        'Bottom lane = retry TTL',
        'Right corner = dead letter queue',
      ],
    },
    metrics: {
      eyebrow: 'Backend Counters',
      title: 'Metrics',
      labels: {
        processed: 'Processed',
        failed: 'Failures',
        retried: 'Retried',
        dlq: 'Dead Letters',
      },
    },
    logs: {
      eyebrow: 'Live Event Stream',
      title: 'Broker and worker logs',
      empty: 'Logs will scroll here as the queue moves.',
    },
    errors: {
      publish: 'Failed to publish customer',
      fetchState: 'Unable to fetch initial backend state',
      init: 'Unknown frontend initialization error',
      socket: 'WebSocket connection failed. Make sure the backend is running.',
      addNormal: 'Failed to add normal customer',
      addVip: 'Failed to add vip customer',
    },
  },
  pt: {
    hero: {
      eyebrow: 'Projeto de Aprendizado RabbitMQ',
      title: 'Simulador de Filas',
      copy:
        'Veja FIFO, prioridade VIP, retries e dead-letter routing acontecerem enquanto pequenos clientes passam pelo balcão de atendimento.',
      languageLabel: 'Idioma',
      languageButton: 'English',
      legend: ['Cliente normal', 'Cliente VIP', 'Área de retry', 'Canto da DLQ'],
    },
    controlPanel: {
      eyebrow: 'Produtor Interativo',
      title: 'Enviar clientes para o RabbitMQ',
      copy:
        'Cada clique publica uma mensagem. Clientes VIP usam prioridade de mensagem do RabbitMQ para avançar na fila.',
      addCustomer: 'Adicionar Cliente',
      addVipCustomer: 'Adicionar VIP ⭐',
    },
    status: {
      title: 'Aviso de conexão',
    },
    scene: {
      eyebrow: 'Balcão Pixel Art',
      title: 'Fluxo visual do RabbitMQ',
      subtitle: 'Um mini jogo de filas alimentado por eventos reais do RabbitMQ',
      queueCount: (count) => `${count} na fila`,
      consumerBusy: (id) => `consumer ocupado #${id}`,
      consumerIdle: 'consumer livre',
      activeWorker: 'Worker ativo',
      controls: {
        title: 'Velocidade da simulação',
        slow: 'Lenta',
        normal: 'Normal',
        fast: 'Rápida',
      },
      posters: {
        publish: 'publicar',
        flow: 'ack / retry / dlq',
      },
      door: 'novas mensagens',
      queueLabel: 'queue.main',
      loading: 'carregando...',
      waitingCount: (count) => `${count} aguardando`,
      deskLabel: 'consumer',
      processing: (id) => `processando #${id}`,
      waiting: 'aguardando',
      ackSpeech: 'ACK manual em caso de sucesso',
      readySpeech: 'Pronto para a próxima mensagem',
      retryLabel: 'queue.retry',
      retryingCount: (count) => `${count} em retry`,
      dlqLabel: 'queue.dlq',
      failedCount: (count) => `${count} falharam`,
      retryHint: 'Clientes com falha esperam aqui e depois voltam andando para a fila.',
      dlqHint: 'Mensagens que passam do limite de retry caminham lentamente para a área de falha.',
      vipLane: 'Atalho VIP',
      flowNotes: {
        publish: 'Publicar',
        queue: 'queue.main',
        ack: 'Saída ACK',
      },
      legend: [
        'Entrada à esquerda = mensagem publicada',
        'Fila central = aguardando no RabbitMQ',
        'Balcão = consumer processando',
        'Faixa inferior = retry com TTL',
        'Canto direito = dead letter queue',
      ],
    },
    metrics: {
      eyebrow: 'Contadores do Backend',
      title: 'Métricas',
      labels: {
        processed: 'Processadas',
        failed: 'Falhas',
        retried: 'Reenviadas',
        dlq: 'Dead Letters',
      },
    },
    logs: {
      eyebrow: 'Fluxo de Eventos',
      title: 'Logs do broker e do worker',
      empty: 'Os logs vão aparecer aqui conforme a fila se move.',
    },
    errors: {
      publish: 'Falha ao publicar o cliente',
      fetchState: 'Não foi possível carregar o estado inicial do backend',
      init: 'Erro desconhecido ao inicializar o frontend',
      socket: 'A conexão WebSocket falhou. Verifique se o backend está rodando.',
      addNormal: 'Falha ao adicionar cliente normal',
      addVip: 'Falha ao adicionar cliente vip',
    },
  },
};

export function getUiText(language: Language): UiText {
  return uiText[language];
}

export function localizeFrontendError(
  message: string | null,
  language: Language,
): string | null {
  if (!message) {
    return null;
  }

  const localizedErrors = uiText[language].errors;
  const englishErrors = uiText.en.errors;

  switch (message) {
    case englishErrors.fetchState:
      return localizedErrors.fetchState;
    case englishErrors.init:
      return localizedErrors.init;
    case englishErrors.socket:
      return localizedErrors.socket;
    case englishErrors.addNormal:
    case englishErrors.addVip:
      return localizedErrors.publish;
    default:
      return message;
  }
}
