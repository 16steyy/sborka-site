import { useCallback, useEffect, useRef, useState } from 'react';
import PasswordForm from '../components/PasswordForm.jsx';
import { billingRequest } from '../data/checkout.js';
import { planName } from '../data/pricing.js';
import { url, useRouter } from '../lib/router.jsx';
import { clearToken, useSession } from '../lib/session.js';

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Moscow',
});

function EmailSettings({ token, onVerified, onExpired }) {
  const [address, setAddress] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);

  function switchStep() {
    setError('');
    setConfirm(!confirm);
  }

  async function submit(event) {
    event.preventDefault();
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError('');
    try {
      const body = confirm ? { code: new FormData(event.currentTarget).get('code') } : { email: address.trim() };
      await billingRequest(confirm ? '/auth/email/confirm' : '/auth/email/request', { token, body, signal: controller.signal });
      if (controller.signal.aborted) return;
      if (confirm) onVerified();
      else {
        setSentTo(body.email);
        setConfirm(true);
      }
    } catch (failure) {
      if (controller.signal.aborted) return;
      if (failure.status === 401) onExpired();
      else if (failure.message === 'email_already_verified') onVerified();
      else setError(failure.status === 429 ? 'Слишком много попыток. Попробуйте через минуту.' :
        failure.message === 'invalid_email_code' ? 'Код неверный или истёк. Проверьте код или запросите новый.' :
        confirm ? 'Не удалось подтвердить адрес. Проверьте код и попробуйте ещё раз.' :
        'Не удалось отправить письмо. Проверьте адрес и попробуйте позже.');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <form method="post" className="checkout-form ym-disable-submit" onSubmit={submit}>
      {confirm ? <label>Код из письма
        <input key="code" name="code" className="ym-disable-keys" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" maxLength={6} disabled={busy} />
        <small>{sentTo && <span className="ym-hide-content">Письмо отправлено на {sentTo}. </span>}Код из шести цифр действует 10 минут.</small>
      </label> : <label>Электронная почта
        <input name="email" className="ym-disable-keys" type="email" autoComplete="email" required maxLength={254}
          value={address} onChange={(event) => setAddress(event.target.value)} disabled={busy} />
      </label>}
      {error && <p className="account-feedback account-error" role="alert">{error}</p>}
      <div className="checkout-actions">
        <button className="btn btn-ghost" disabled={busy}>{busy ? 'Подождите…' : confirm ? 'Подтвердить почту' : 'Отправить код'}</button>
        <button type="button" className="account-link" disabled={busy} onClick={switchStep}>
          {confirm ? 'Запросить новый код' : 'У меня есть код'}
        </button>
      </div>
    </form>
  );
}

function activeExpiry(profile) {
  return profile.expires_at ?? (profile.plan === 'pro' ? profile.pro_expires_at : null);
}

function LegalLinks() {
  return (
    <nav className="account-legal" aria-label="Документы сервиса">
      <a href={url('/privacy/')}>Политика конфиденциальности</a>
      <a href={url('/terms/')}>Пользовательское соглашение</a>
    </nav>
  );
}

function Dashboard({ token, onExpired }) {
  const [profile, setProfile] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const [leaving, setLeaving] = useState(false);
  const refresh = () => setAttempt((n) => n + 1);
  const signout = useRef(null);
  useEffect(() => () => signout.current?.abort(), []);
  useEffect(() => {
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    let timer;
    setError('');
    billingRequest('/me', { token, signal: controller.signal }).then((data) => {
      if (controller.signal.aborted) return;
      setProfile(data);
      const remaining = Date.parse(activeExpiry(data)) - Date.now();
      timer = setTimeout(refresh, remaining > 0 ? Math.min(60_000, remaining + 1000) : 60_000);
    }).catch((failure) => {
      if (controller.signal.aborted) return;
      if (failure.status === 401) onExpired();
      else {
        setProfile(null);
        setError('Не удалось загрузить данные аккаунта.');
        timer = setTimeout(refresh, 60_000);
      }
    });
    return () => { controller.abort(); clearTimeout(timer); };
  }, [token, attempt, onExpired]);

  async function logout() {
    if (signout.current) return;
    const controller = new AbortController();
    signout.current = controller;
    setLeaving(true);
    setLogoutError('');
    try {
      await billingRequest('/auth/logout', { token, method: 'POST', signal: controller.signal });
      if (!controller.signal.aborted) clearToken(token);
    } catch (failure) {
      if (controller.signal.aborted) return;
      if (failure.status === 401) onExpired();
      else setLogoutError('Не удалось выйти. Попробуйте ещё раз.');
    } finally {
      signout.current = null;
      if (!controller.signal.aborted) setLeaving(false);
    }
  }

  const paid = profile && profile.plan !== 'free';
  const expiry = profile && activeExpiry(profile);
  return (
    <div className="page wrap account-page dashboard">
      <header className="account-heading dashboard-heading">
        <h1>Личный кабинет</h1>
        <button className="btn btn-ghost" disabled={leaving} onClick={logout}>{leaving ? 'Выходим…' : 'Выйти'}</button>
      </header>
      {logoutError && <p role="alert">{logoutError}</p>}
      {error ? <div className="account-panel"><p role="alert">{error}</p>
        <button className="btn btn-ghost" onClick={refresh}>Повторить загрузку</button>
      </div> : !profile ? <p role="status">Загружаем профиль…</p> : (
        <div className="dashboard-grid">
          <section className="account-panel plan-summary">
            <h2>Ваш тариф</h2>
            <strong className="account-plan">{planName(profile.plan)}</strong>
            <p>{paid ? 'Подписка активна' : 'Бесплатный тариф без ограничения по времени'}</p>
            {expiry && <div className="account-detail">
              <span>Доступ до</span>
              <time dateTime={expiry}>{dateFormat.format(new Date(expiry))} МСК</time>
            </div>}
            <a className="btn btn-primary" href={url('/pricing/')}>Тарифы и оплата</a>
          </section>
          <section className="account-panel">
            <h2>Профиль</h2>
            <dl className="account-details">
              <dt>Имя пользователя</dt><dd className="ym-hide-content">{profile.username}</dd>
              {profile.verified_email && <><dt>Подтверждённая почта</dt><dd className="ym-hide-content">{profile.verified_email}</dd></>}
            </dl>
            {!profile.verified_email && <EmailSettings token={token} onVerified={refresh} onExpired={onExpired} />}
          </section>
        </div>
      )}
      <LegalLinks />
    </div>
  );
}

export default function Account({ mode }) {
  const token = useSession();
  const register = mode === 'register';
  const { navigate } = useRouter();
  const [expired, setExpired] = useState(false);
  const [trialUntil, setTrialUntil] = useState(null);
  const onExpired = useCallback(() => {
    if (clearToken(token)) setExpired(true);
  }, [token]);
  useEffect(() => {
    if (register && token) navigate(url('/account/'), { replace: true });
  }, [register, token, navigate]);
  useEffect(() => {
    if (!register || token) return;
    const controller = new AbortController();
    billingRequest('/catalog', { signal: controller.signal }).then(catalog => {
      if (!controller.signal.aborted) setTrialUntil(catalog.pro_trial_signup_until);
    }).catch(() => {});
    return () => controller.abort();
  }, [register, token]);
  if (token) return <Dashboard key={token} token={token} onExpired={onExpired} />;
  return (
    <div className="page wrap account-page">
      <header className="account-heading">
        <h1>{register ? 'Создать аккаунт' : 'Вход в Sborka'}</h1>
        <p>{register ? 'Придумайте имя и пароль для входа в Sborka.' : 'Войдите, чтобы посмотреть свой тариф и управлять подпиской.'}</p>
        {register && Date.parse(trialUntil) > Date.now() &&
          <p>До конца 11 декабря по Москве при регистрации — 3 дня Sborka Pro бесплатно.</p>}
      </header>
      {expired && <p role="status">Сессия истекла. Войдите снова.</p>}
      <PasswordForm register={register} onSuccess={() => setExpired(false)}>
        <p>{register ? 'Уже есть аккаунт?' : 'Впервые в Sborka?'}{' '}
          <a href={url(register ? '/account/' : '/register/')}>{register ? 'Войти' : 'Создать аккаунт'}</a>
        </p>
      </PasswordForm>
      <LegalLinks />
    </div>
  );
}
