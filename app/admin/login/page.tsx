'use client';

import { useActionState } from 'react';
import { login } from '../actions';

export default function Login() {
  const [state, action, pending] = useActionState(login, { error: '' });
  return (
    <div className="cms-login">
      <form action={action} className="cms-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo.png" alt="ОрКли" height={90} />
        <h1>Управление сайтом</h1>
        <label>Логин<input name="login" autoComplete="username" required defaultValue="admin" /></label>
        <label>Пароль<input name="password" type="password" autoComplete="current-password" required autoFocus /></label>
        {state.error && <p className="cms-error">{state.error}</p>}
        <button className="cms-btn primary" disabled={pending}>{pending ? 'Входим…' : 'Войти'}</button>
      </form>
    </div>
  );
}
