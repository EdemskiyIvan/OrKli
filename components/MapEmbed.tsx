import type { Settings } from '@/lib/types';

/** Яндекс Карта с карточкой организации (oid берётся из ссылки на карточку в настройках). */
export function MapEmbed({ s, height = 380 }: { s: Settings; height?: number }) {
  const oid = /\/(\d{6,})/.exec(s.yandexMapUrl)?.[1];
  const src = oid
    ? `https://yandex.ru/map-widget/v1/?oid=${oid}&ol=biz&z=16`
    : `https://yandex.ru/map-widget/v1/?ll=${s.lon}%2C${s.lat}&pt=${s.lon}%2C${s.lat}&z=16`;
  return (
    <div className="map-embed" style={{ height }}>
      <iframe src={src} title={`Клиника ОрКли на карте: ${s.address}`} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />
    </div>
  );
}
