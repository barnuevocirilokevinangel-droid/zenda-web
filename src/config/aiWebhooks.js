export const AI_WEBHOOKS_CACHE_KEY = 'zenda_ai_webhooks_v1';

export const DEFAULT_AI_WEBHOOKS = {
  trendsWebhook: import.meta.env.VITE_N8N_TRENDS_WEBHOOK || '',
  strategyWebhook: import.meta.env.VITE_N8N_STRATEGY_WEBHOOK || '',
  scriptWebhook: import.meta.env.VITE_N8N_SCRIPT_WEBHOOK || '',
  demoModeFallback: true,
};

export function normalizeWebhookSettings(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    trendsWebhook: String(
      src.trendsWebhook ?? DEFAULT_AI_WEBHOOKS.trendsWebhook ?? '',
    ).trim(),
    strategyWebhook: String(
      src.strategyWebhook ?? DEFAULT_AI_WEBHOOKS.strategyWebhook ?? '',
    ).trim(),
    scriptWebhook: String(
      src.scriptWebhook ?? DEFAULT_AI_WEBHOOKS.scriptWebhook ?? '',
    ).trim(),
    demoModeFallback:
      typeof src.demoModeFallback === 'boolean'
        ? src.demoModeFallback
        : DEFAULT_AI_WEBHOOKS.demoModeFallback,
  };
}

export function loadCachedAiWebhooks() {
  try {
    const raw = localStorage.getItem(AI_WEBHOOKS_CACHE_KEY);
    if (raw) {
      return normalizeWebhookSettings(JSON.parse(raw));
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_AI_WEBHOOKS };
}

export function saveCachedAiWebhooks(settings) {
  const normalized = normalizeWebhookSettings(settings);
  try {
    localStorage.setItem(AI_WEBHOOKS_CACHE_KEY, JSON.stringify(normalized));
  } catch {
    // ignore storage errors
  }
  return normalized;
}

export function resolveWebhookUrl(settings, key) {
  const normalized = normalizeWebhookSettings(settings);
  return String(normalized[key] || DEFAULT_AI_WEBHOOKS[key] || '').trim();
}
