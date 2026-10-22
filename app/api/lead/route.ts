import { NextResponse } from 'next/server';
import { after } from 'next/server';
import { getContent, saveLead } from '@/lib/store';
import { notify, verifyCaptcha } from '@/lib/notify';
import type { Lead } from '@/lib/types';

const hits = new Map<string, number[]>();
const clip = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n);

export async function POST(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 10 * 60_000);
  if (recent.length >= 5) return NextResponse.json({ error: 'Слишком много заявок подряд, попробуйте позже' }, { status: 429 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Некорректные данные' }, { status: 400 });

  const name = clip(body.name, 80);
  const phone = clip(body.phone, 30);
  const bot = !!body.website || Number(body.t) < 2500;
  if (!name || phone.replace(/\D/g, '').length < 11) return NextResponse.json({ error: 'Укажите имя и телефон' }, { status: 400 });
  if (bot) return NextResponse.json({ ok: true }); // тихо отбрасываем ботов
  if (!(await verifyCaptcha(clip(body.token, 4000), ip))) return NextResponse.json({ error: 'Не пройдена проверка на робота' }, { status: 400 });

  hits.set(ip, [...recent, now]);
  const lead: Lead = {
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date(now).toISOString(),
    name, phone,
    service: clip(body.service, 120),
    question: clip(body.question, 1000),
    form: clip(body.form, 120),
    page: clip(body.page, 200),
    status: 'new',
  };
  await saveLead(lead);
  const { settings } = await getContent();
  after(() => notify(lead, settings));
  return NextResponse.json({ ok: true });
}
