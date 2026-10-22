import type { NextConfig } from 'next';

const config: NextConfig = {
  trailingSlash: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }],
  },
  async redirects() {
    return [
      // Старые адреса orkli.ru — 301 на новые страницы, чтобы не потерять позиции после переезда
      { source: '/practice/gastroenterologiya', destination: '/services/gastroenterologiya/', statusCode: 301 },
      { source: '/practice/gastroenterologiya/fibrogastroduodenoskopiya', destination: '/services/gastroenterologiya/fgds/', statusCode: 301 },
      { source: '/practice/gastroenterologiya/gastroskopiya_zheludka', destination: '/services/gastroenterologiya/fgds/', statusCode: 301 },
      { source: '/practice/endoskopiya', destination: '/services/gastroenterologiya/fgds/', statusCode: 301 },
      { source: '/practice/urologiya', destination: '/services/urologiya/', statusCode: 301 },
      { source: '/practice/urologiya/lechenie_cistita', destination: '/services/urologiya/lechenie-cistita/', statusCode: 301 },
      { source: '/practice/urologiya/lechenie_hronicheskogo_prostatita', destination: '/services/urologiya/lechenie-prostatita/', statusCode: 301 },
      { source: '/practice/urologiya/:rest*', destination: '/services/urologiya/', statusCode: 301 },
      { source: '/practice/obwaya_hirurgiya', destination: '/services/hirurgiya/', statusCode: 301 },
      { source: '/practice/kardiologiya', destination: '/services/kardiologiya/', statusCode: 301 },
      { source: '/practice/kardiologiya/sutochnoe_monitorirovanie_po_holteru', destination: '/services/kardiologiya/ekg-holter/', statusCode: 301 },
      { source: '/practice/terapiya', destination: '/services/terapiya/', statusCode: 301 },
      { source: '/practice/ginekologiya', destination: '/services/ginekologiya/', statusCode: 301 },
      { source: '/practice/ginekologiya/:rest*', destination: '/services/ginekologiya/', statusCode: 301 },
      { source: '/practice/dermatologiya', destination: '/services/dermatologiya/', statusCode: 301 },
      { source: '/practice/endokrinologiya', destination: '/services/endokrinologiya/', statusCode: 301 },
      { source: '/practice/onkologiya', destination: '/services/onkologiya/', statusCode: 301 },
      { source: '/practice/laboratornaya_diagnostika', destination: '/services/laboratornaya-diagnostika/', statusCode: 301 },
      { source: '/practice/ultrazvukovaya_diagnostika', destination: '/services/uzi/', statusCode: 301 },
      { source: '/practice/ultrazvukovaya_diagnostika/:rest*', destination: '/services/uzi/', statusCode: 301 },
      { source: '/practice/funkcionalnaya_diagnostika', destination: '/services/funkcionalnaya-diagnostika/', statusCode: 301 },
      { source: '/practice/medicinskoe_obsledovanie', destination: '/services/medicinskie-obsledovaniya/', statusCode: 301 },
      { source: '/practice/procedury', destination: '/services/procedury/', statusCode: 301 },
      { source: '/practice/informacionnyj_centr/pravovaja_informacija', destination: '/documents/pravovaya-informaciya/', statusCode: 301 },
      { source: '/practice/informacionnyj_centr/nadzornye_i_kontroliruyuwie_organy', destination: '/documents/nadzornye-organy/', statusCode: 301 },
      { source: '/practice/informacionnyj_centr/o_medicinskoj_deyatelnosti', destination: '/documents/pravila-vnutrennego-rasporyadka/', statusCode: 301 },
      { source: '/practice/informacionnyj_centr/:rest*', destination: '/documents/', statusCode: 301 },
      { source: '/practice/:rest*', destination: '/services/', statusCode: 301 },
      { source: '/akcii', destination: '/promo/', statusCode: 301 },
      { source: '/articles/:rest*', destination: '/blog/', statusCode: 301 },
      { source: '/news/:rest*', destination: '/blog/', statusCode: 301 },
      { source: '/o_klinike', destination: '/about/', statusCode: 301 },
      { source: '/certificates', destination: '/documents/licenziya/', statusCode: 301 },
      { source: '/fz152', destination: '/documents/soglasie/', statusCode: 301 },
      { source: '/entry', destination: '/contacts/', statusCode: 301 },
      { source: '/online', destination: '/contacts/', statusCode: 301 },
      { source: '/otzyvy', destination: '/about/', statusCode: 301 },
      { source: '/guestbook', destination: '/about/', statusCode: 301 },
      { source: '/v2', destination: '/', statusCode: 301 },
      { source: '/v2/:path*', destination: '/:path*', statusCode: 301 },
      { source: '/v3', destination: '/', statusCode: 301 },
      { source: '/v3/:path*', destination: '/:path*', statusCode: 301 },
    ];
  },
};

export default config;
