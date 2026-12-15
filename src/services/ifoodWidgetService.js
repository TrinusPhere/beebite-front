const DEFAULT_WIDGET_ID = "1019842e-de21-47d4-9022-3bdfb82a2d69";
const MAX_RETRY_ATTEMPTS = 20;
const RETRY_INTERVAL_MS = 500;
const WIDGET_SELECTOR =
  'iframe[src*="widgets.ifood.com.br"], iframe[src*="ifood.com.br/widget"], [id*="ifood-widget"], [class*="ifood-widget"], .ifood-widget-wrapper';

const getWidgetId = () => {
  try {
    const envId = import.meta?.env?.VITE_IFOOD_WIDGET_ID;
    if (typeof envId === "string" && envId.trim()) {
      return envId.trim();
    }
  } catch {
    // Fallback to default widget ID
  }
  return DEFAULT_WIDGET_ID;
};

class IfoodWidgetService {
  constructor() {
    this.widgetId = getWidgetId();
    this.merchantIds = new Set();
    this.initialized = false;
    this.pendingShow = false;
    this.launcherVisible = false;
    this.retryTimer = null;
    this.retryCount = 0;
    this.observer = null;
  }

  isAvailable() {
    try {
      return (
        typeof window !== "undefined" &&
        Boolean(window.iFoodWidget) &&
        typeof window.iFoodWidget.init === "function"
      );
    } catch {
      return false;
    }
  }

  _collectMerchants(merchants = []) {
    if (!Array.isArray(merchants)) return;
    for (const id of merchants) {
      if (typeof id === "string" && id.trim()) {
        this.merchantIds.add(id.trim());
      }
    }
  }

  _clearRetryTimer() {
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
  }

  _applyLauncherVisibility() {
    if (typeof document === "undefined") return;
    try {
      const nodes = document.querySelectorAll(WIDGET_SELECTOR);
      nodes.forEach((node) => {
        const target =
          node.parentElement &&
          node.parentElement !== document.body &&
          node.parentElement.childElementCount === 1
            ? node.parentElement
            : node;
        target.style.display = this.launcherVisible ? "" : "none";
      });
    } catch {
      // Defensive guard
    }
  }

  _ensureObserver() {
    if (
      this.observer ||
      typeof MutationObserver === "undefined" ||
      typeof document === "undefined" ||
      !document.body
    ) {
      return;
    }
    try {
      this.observer = new MutationObserver(() => {
        if (!this.launcherVisible) {
          this._applyLauncherVisibility();
        }
      });
      this.observer.observe(document.body, { childList: true, subtree: true });
    } catch {
      // Defensive guard
    }
  }

  setLauncherVisible(visible) {
    this.launcherVisible = Boolean(visible);
    this._ensureObserver();
    if (!this.launcherVisible) {
      this._clearRetryTimer();
      this.hide();
    }
    this._applyLauncherVisibility();
  }

  _tryInit() {
    if (!this.launcherVisible) {
      this._clearRetryTimer();
      return false;
    }

    if (!this.isAvailable()) {
      if (this.retryCount < MAX_RETRY_ATTEMPTS) {
        this.retryCount += 1;
        this._clearRetryTimer();
        this.retryTimer = setTimeout(() => this._tryInit(), RETRY_INTERVAL_MS);
      }
      return false;
    }

    try {
      const payload = {
        widgetId: this.widgetId,
        merchantIds: Array.from(this.merchantIds),
      };
      window.iFoodWidget.init(payload);
      this.initialized = true;
      this.retryCount = 0;
      this._clearRetryTimer();
      this._applyLauncherVisibility();

      if (this.pendingShow && typeof window.iFoodWidget.show === "function") {
        this.pendingShow = false;
        window.iFoodWidget.show();
      }
      return true;
    } catch (error) {
      console.warn("Não foi possível inicializar o Widget do iFood:", error);
      return false;
    }
  }

  init(merchants = []) {
    try {
      this._collectMerchants(merchants);
      this.launcherVisible = true;
      this._ensureObserver();
      this.retryCount = 0;
      return this._tryInit();
    } catch (error) {
      console.warn("Erro ao configurar o Widget do iFood:", error);
      return false;
    }
  }

  show() {
    try {
      this.setLauncherVisible(true);
      if (!this.initialized) {
        this.pendingShow = true;
        this.init();
        return;
      }

      if (
        typeof window !== "undefined" &&
        window.iFoodWidget &&
        typeof window.iFoodWidget.show === "function"
      ) {
        window.iFoodWidget.show();
      }
    } catch (error) {
      console.warn("Não foi possível abrir o Widget do iFood:", error);
    }
  }

  hide() {
    try {
      this.pendingShow = false;
      if (
        typeof window !== "undefined" &&
        window.iFoodWidget &&
        typeof window.iFoodWidget.hide === "function"
      ) {
        window.iFoodWidget.hide();
      }
    } catch (error) {
      console.warn("Não foi possível ocultar o Widget do iFood:", error);
    }
  }
}

export { DEFAULT_WIDGET_ID };
export const ifoodWidgetService = new IfoodWidgetService();
export default ifoodWidgetService;
