import { useEffect, useRef, useState } from 'react';
import { billingRequest } from '../data/checkout.js';
import { saveToken } from '../lib/session.js';

export default function PasswordForm({ register, onSuccess, children }) {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);

  async function submit(event) {
    event.preventDefault();
    if (request.current) return;
    const form = new FormData(event.currentTarget);
    const username = form.get('username').trim();
    const password = form.get('password');
    if (register && ([...password].length < 12 || new TextEncoder().encode(password).length > 128)) {
      setError('Используйте пароль от 12 символов, длиной до 128 байт.');
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError('');
    try {
      const { token } = await billingRequest(register ? '/auth/register' : '/auth/login', {
        body: { username, password }, signal: controller.signal,
      });
      if (!controller.signal.aborted) {
        saveToken(token);
        onSuccess?.();
      }
    } catch (failure) {
      if (!controller.signal.aborted) {
        const messages = {
          401: 'Неверное имя пользователя или пароль.',
          409: 'Это имя уже занято. Выберите другое или войдите в свой аккаунт.',
          400: register ? 'Проверьте имя пользователя и длину пароля.' : 'Проверьте имя пользователя и пароль.',
          429: 'Слишком много попыток. Попробуйте позже.',
        };
        setError(messages[failure.status] || 'Сервис недоступен. Повторите попытку.');
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <form method="post" className="checkout-form account-panel ym-disable-submit" onSubmit={submit}>
      <label>Имя пользователя
        <input name="username" className="ym-disable-keys" required autoComplete="username" autoCapitalize="none" spellCheck={false}
          pattern={register ? '[A-Za-z0-9_]{3,32}' : undefined} disabled={busy} />
        {register && <small>3–32 символа. Латинские буквы, цифры и знак подчёркивания.</small>}
      </label>
      <div>
        <label htmlFor="account-password">Пароль</label>
        <div className="password-field">
          <input id="account-password" name="password" className="ym-disable-keys" type={visible ? 'text' : 'password'} required
            minLength={register ? 12 : undefined} autoComplete={register ? 'new-password' : 'current-password'}
            aria-describedby={register ? 'password-help' : undefined} disabled={busy} />
          <button type="button" aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
            onClick={() => setVisible(!visible)}>{visible ? 'Скрыть' : 'Показать'}</button>
        </div>
        {register && <small id="password-help">От 12 символов.</small>}
      </div>
      {error && <p className="account-feedback account-error" role="alert">{error}</p>}
      <div className="account-submit">
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Подождите…' : register ? 'Создать аккаунт' : 'Войти'}</button>
        {children}
      </div>
    </form>
  );
}
