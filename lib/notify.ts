import 'server-only';
import type { Lead, Settings } from './types';

// Уведомления о заявках. Токены — в переменных окружения Vercel, получатели — в CMS (Настройки).
// TELEGRAM_BOT_TOKEN + settings.telegramChatId; MAX_BOT_TOKEN + settings.maxChatId;
// RESEND_API_KEY (+ RESEND_FROM) + settings.notifyEmails. Ошибки не ломают отправку формы.

const text = (l: Lead) => [
  '🩺 Новая заявка с сайта ОрКли',
  `Имя: ${l.name}`,
  `Телефон: ${l.phone}`,
  l.service && `Услуга: ${l.service}`,
  l.question && `Комментарий: ${l.question}`,
  `Форма: ${l.form}`,
  `Страница: ${l.page}`,
].filter(Boolean).join('\n');

async function telegram(l: Lead, s: Settings) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !s.telegramChatId) return;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: s.telegramChatId, text: text(l), disable_web_page_preview: true }),
  });
}

// MAX Bot API: https://dev.max.ru/docs-api — POST /messages?chat_id=…, токен в заголовке Authorization.
async function max(l: Lead, s: Settings) {
  const token = process.env.MAX_BOT_TOKEN;
  if (!token || !s.maxChatId) return;
  const param = s.maxChatId.startsWith('u') ? `user_id=${s.maxChatId.slice(1)}` : `chat_id=${s.maxChatId}`;
  await fetch(`https://platform-api.max.ru/messages?${param}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: token },
    body: JSON.stringify({ text: text(l) }),
  });
}

async function email(l: Lead, s: Settings) {
  const key = process.env.RESEND_API_KEY;
  const to = s.notifyEmails.split(',').map(x => x.trim()).filter(Boolean);
  if (!key || !to.length) return;
  const esc = (v: string) => v.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]!);
  await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || 'Сайт ОрКли <onboarding@resend.dev>', to,
      subject: `Заявка с сайта: ${l.name}, ${l.phone}`,
      html: `<pre style="font:15px/1.5 sans-serif">${esc(text(l))}</pre>`,
    }),
  });
}

export async function notify(l: Lead, s: Settings) {
  await Promise.allSettled([telegram(l, s), max(l, s), email(l, s)]);
}

export async function verifyCaptcha(token: string, ip: string) {
  const secret = process.env.SMARTCAPTCHA_SERVER_KEY;
  if (!secret) return true;
  if (!token) return false;
  try {
    const r = await fetch(`https://smartcaptcha.yandexcloud.net/validate?secret=${encodeURIComponent(secret)}&token=${encodeURIComponent(token)}&ip=${encodeURIComponent(ip)}`);
    const j = await r.json();
    return j.status === 'ok';
  } catch { return true; } // сервис капчи недоступен — не теряем заявку
}
