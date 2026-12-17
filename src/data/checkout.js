const configuredApi = import.meta.env.VITE_SBORKA_API_URL;
const useDevProxy = import.meta.env.DEV && !configuredApi;

export function checkoutLink(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    if (url.protocol === 'https:' || (import.meta.env.DEV && url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) {
      return url.href;
    }
  } catch {
    return null;
  }
  return null;
}

const validApi = checkoutLink(configuredApi || 'https://api.sborkamc.ru');
export const billingOrigin = validApi ? new URL(validApi).origin : '';
export const sessionKey = 'sborka.billing:' + billingOrigin;

export async function billingRequest(path, { token, body, method = body ? 'POST' : 'GET', signal } = {}) {
  if (!billingOrigin) throw new Error('billing_unavailable');
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body) headers['Content-Type'] = 'application/json';
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  else signal?.addEventListener('abort', abort, { once: true });
  const timeout = setTimeout(abort, 30_000);
  try {
    const response = await fetch((useDevProxy ? '/__sborka_api' : billingOrigin) + '/v1' + path, {
      credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
      method, headers, body: body && JSON.stringify(body), signal: controller.signal, redirect: 'error',
    });
    const data = await response.json().catch(() => null);
    if ((!response.ok || (response.status !== 204 && !data)) && !(response.status === 409 && path === '/orders' && data?.id)) {
      throw Object.assign(new Error(data?.error), { status: response.status });
    }
    return data;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', abort);
  }
}

const rubles = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' });

export function offerPrice(offer) {
  return rubles.format(offer.amount_minor / 100);
}

export function offerLabel(offer) {
  return offerPrice(offer) + (offer.period === 'year' ? ' за год' : ' за месяц');
}
