import { NextResponse } from 'next/server';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { isAuthed } from '@/lib/auth';

// Загрузка файлов из CMS. На Vercel файл уходит из браузера напрямую в Blob
// (обходит лимит 4,5 МБ на тело запроса функции), здесь только выдаётся токен.
// Локально без BLOB_READ_WRITE_TOKEN файл сохраняется в public/uploads.

export async function POST(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Нет доступа' }, { status: 401 });

  if ((req.headers.get('content-type') || '').includes('application/json')) {
    const body = (await req.json()) as HandleUploadBody;
    try {
      const json = await handleUpload({
        body, request: req,
        onBeforeGenerateToken: async () => ({
          allowedContentTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'],
          maximumSizeInBytes: 30 * 1024 * 1024,
          addRandomSuffix: true,
        }),
        onUploadCompleted: async () => {},
      });
      return NextResponse.json(json);
    } catch (e) {
      return NextResponse.json({ error: (e as Error).message }, { status: 400 });
    }
  }

  if (process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ error: 'Используйте прямую загрузку' }, { status: 400 });
  const fd = await req.formData();
  const file = fd.get('file') as File | null;
  if (!file) return NextResponse.json({ error: 'Файл не передан' }, { status: 400 });
  const name = `${Date.now()}-${file.name.replace(/[^\w.-]+/g, '_')}`;
  const dir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/uploads/${name}` });
}
