import type { Metadata, Viewport } from 'next';
import '@/styles/site.css';
import '@/styles/inner.css';
import '@/styles/extra.css';

export const metadata: Metadata = {
  icons: { icon: '/brand/favicon.png', apple: '/brand/favicon.png' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0c2a54' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        {/* Настройки версии для слабовидящих применяются до отрисовки, без мигания */}
        <script dangerouslySetInnerHTML={{ __html: `try{var a=JSON.parse(localStorage.getItem('a11y')||'{}');var h=document.documentElement;if(a.on){h.classList.add('a11y');h.dataset.fs=a.fs||'1';h.dataset.scheme=a.scheme||'bw';if(a.noimg)h.classList.add('a11y-noimg')}}catch(e){}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
