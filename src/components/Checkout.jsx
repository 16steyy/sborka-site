import { useCallback, useEffect, useState } from 'react';
import { billingRequest, checkoutLink, offerLabel } from '../data/checkout.js';
import { planName } from '../data/pricing.js';
import { url } from '../lib/router.jsx';
import { clearToken, useSession } from '../lib/session.js';
import PasswordForm from './PasswordForm.jsx';

const statuses = {
  CREATING: 'Готовим ссылку для оплаты.',
  PENDING: 'Ожидаем подтверждения оплаты.',
  CONFIRMED: 'Оплата подтверждена. В приложении Sborka войдите в этот же аккаунт.',
  CLOSED: 'Заказ закрыт в Sborka. Не оплачивайте старую ссылку. Если деньги уже списаны, проверьте оплату.',
  CANCELED: 'Заказ отменён.',
  EXPIRED: 'Срок оплаты истёк.',
  DISPUTED: 'Платёж оспорен.',
  CHARGEBACKED: 'Платёж возвращён.',
  PARTIALLY_REFUNDED: 'Часть платежа возвращена. Этот платёж больше не даёт доступ к тарифу.',
};

function rememberOrder(id) {
  const page = new URL(location.href);
  page.searchParams.set('order', id);
  history.replaceState(history.state, '', page);
}

export default function Checkout(props) {
  const token = useSession();
  const [expired, setExpired] = useState(false);
  const expire = useCallback(() => {
    if (clearToken(token)) setExpired(true);
  }, [token]);
  return <CheckoutSession key={token} token={token} expired={expired} onExpired={expire}
    onLogin={() => setExpired(false)} {...props} />;
}

function CheckoutSession({ catalog, catalogError, reloadCatalog, token, expired, onExpired, onLogin }) {
  const [orderId, setOrderId] = useState(null);
  const [order, setOrder] = useState(null);
  const [checking, setChecking] = useState(Boolean(token));
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [needsEmail, setNeedsEmail] = useState(false);
  const [notice, setNotice] = useState('');
  const [lookupError, setLookupError] = useState('');
  useEffect(() => {
    const id = new URLSearchParams(location.search).get('order');
    setOrderId(/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id ?? '') ? id : '');
  }, []);

  useEffect(() => {
    if (!token || orderId === null || busy) return;
    if (order?.id === orderId && !['CREATING', 'PENDING'].includes(order.status)) return;
    const controller = new AbortController();
    let timer;
    async function check() {
      try {
        const path = orderId ? '/orders/' + orderId : '/orders';
        const data = await billingRequest(path, { token, signal: controller.signal });
        if (controller.signal.aborted) return;
        setChecking(false);
        setLookupError('');
        setOrder(data);
        if (!data) return;
        if (!orderId) {
          setOrderId(data.id);
          rememberOrder(data.id);
          return;
        }
        if (['CREATING', 'PENDING'].includes(data.status)) timer = setTimeout(check, 3000);
      } catch (failure) {
        if (controller.signal.aborted) return;
        if (failure.status === 401) {
          onExpired();
        } else if (failure.status === 404) {
          setChecking(false);
          setLookupError('Заказ не найден в этом аккаунте.');
        } else {
          setLookupError('Не удалось проверить заказ. Повторяем запрос.');
          timer = setTimeout(check, 5000);
        }
      }
    }
    timer = setTimeout(check, order?.id === orderId ? 3000 : 0);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [token, orderId, order?.id, order?.status, onExpired, busy]);

  async function run(action, message) {
    setBusy(true);
    setNotice('');
    setError('');
    try {
      await action();
    } catch (failure) {
      if (token && failure.status === 401) {
        onExpired();
      } else if (failure.message === 'payment_mismatch') {
        setError('Данные платежа расходятся с заказом. Не платите повторно. Обратитесь в поддержку с номером заказа ' + orderId);
      } else if (failure.status === 429 && failure.message === 'try_again') {
        setError('Повторите проверку через минуту.');
      } else if (failure.message === 'checkout_rate_limited') {
        setError('Слишком много новых заказов. Повторите попытку через 10 минут.');
      } else if (failure.message === 'verified_email_required') {
        setNeedsEmail(true);
      } else {
        setError(message);
      }
    } finally {
      setBusy(false);
    }
  }

  function buy(offer) {
    run(async () => {
      const data = await billingRequest('/orders', { token, body: { plan: offer.plan, period: offer.period } });
      setOrder(data);
      setOrderId(data.id);
      setLookupError('');
      rememberOrder(data.id);
    }, 'Не удалось получить ссылку. Повторите попытку.');
  }

  function updateOrder(action) {
    const cancel = action === 'cancel';
    if (cancel && !window.confirm('Закрыть заказ в Sborka? Старая ссылка Platega может остаться активной. Если деньги уже списаны, выберите «Проверить оплату» вместо отмены.')) return;
    run(async () => {
      const data = await billingRequest('/orders/' + order.id + '/' + action, { token, method: 'POST' });
      setOrder(data);
      setLookupError('');
      if (!cancel && ['PENDING', 'CLOSED'].includes(data.status)) {
        setNotice('Platega пока не подтвердила платёж. Если деньги списаны, не платите повторно.');
      }
    }, cancel ? 'Не удалось закрыть заказ. Обновите страницу.' : 'Не удалось проверить платёж. Если деньги списаны, не платите повторно.');
  }

  function logout() {
    run(async () => {
      await billingRequest('/auth/logout', { token, method: 'POST' });
      clearToken(token);
      setOrder(null);
    }, 'Не удалось выйти. Повторите попытку.');
  }

  const offers = catalog?.sales_enabled ? catalog.offers.filter(offer => offer.period === 'month') : [];
  const paymentUrl = checkoutLink(order?.checkout_url);
  if (!catalog && !orderId && !catalogError && !token) return null;

  return (
    <section className="wrap compare" aria-labelledby="checkout-title">
      <h2 id="checkout-title">Оплата подписки</h2>
      {catalogError && <div className="checkout-actions">
        <p role="status">Каталог временно недоступен.</p>
        <button className="btn btn-ghost" onClick={reloadCatalog}>Повторить запрос</button>
      </div>}
      {catalog && !catalog.sales_enabled && <p role="status">Продажи пока закрыты.</p>}
      {!token && expired && <p role="status">Сессия истекла. Войдите снова.</p>}
      {!token && (offers.length > 0 || orderId) && (
        <PasswordForm key={String(register)} register={register} onSuccess={onLogin}>
            <button type="button" className="account-link" onClick={() => { setRegister(!register); setError(''); }}>
              {register ? 'У меня есть аккаунт' : 'Зарегистрироваться'}
            </button>
        </PasswordForm>
      )}
      {!token && !offers.length && !orderId && <a className="btn btn-ghost" href={url('/account/')}>Личный кабинет</a>}
      {token && (
        <>
          {checking && !lookupError && <p role="status">Проверяем заказы…</p>}
          <div className="checkout-actions">
            {offers.filter(() => !order || !['CREATING', 'PENDING'].includes(order.status)).map(offer => (
              <button key={offer.plan + offer.period} className="btn btn-primary" disabled={busy || checking}
                onClick={() => buy(offer)}>
                {planName(offer.plan)} · {offerLabel(offer)}
              </button>
            ))}
            <a className="btn btn-ghost" href={url('/account/')}>Личный кабинет</a>
            <button className="btn btn-ghost" disabled={busy} onClick={logout}>Выйти</button>
          </div>
          {order && (
            <>
              <p role="status">{planName(order.plan)} · {offerLabel(order)}. {statuses[order.status] ?? order.status}</p>
              {['PENDING', 'CLOSED', 'CANCELED', 'DISPUTED'].includes(order.status) && (
                <div className="checkout-actions">
                  {order.status === 'PENDING' && paymentUrl && !busy && <a className="btn btn-primary" data-native referrerPolicy="no-referrer" href={paymentUrl}>Перейти к оплате в Platega</a>}
                  <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => updateOrder('check')}>Проверить оплату</button>
                  {order.status === 'PENDING' && <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => updateOrder('cancel')}>Отменить заказ</button>}
                </div>
              )}
              {notice && ['PENDING', 'CLOSED'].includes(order.status) && <p role="status">{notice}</p>}
            </>
          )}
        </>
      )}
      {lookupError && <p role="alert">{lookupError}</p>}
      {error && <p role="alert">{error}</p>}
      {needsEmail && <p role="alert">Подтвердите почту в <a href={url('/account/')}>личном кабинете</a> и вернитесь к оплате.</p>}
      {offers.length > 0 && <p>Оплата через Platega. Перед покупкой прочитайте <a href={url('/terms/')}>пользовательское соглашение</a> и <a href={url('/privacy/')}>политику конфиденциальности</a>.</p>}
    </section>
  );
}
