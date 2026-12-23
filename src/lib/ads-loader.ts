/**
 * Отложенная загрузка AdSense: adsbygoogle.js подключается по первому действию
 * посетителя (скролл, касание, клик, клавиша) или, если действий нет, после
 * события load плюс ADS_IDLE_DELAY_MS и простоя потока. Так рекламный код не
 * мешает гидратации и первому вводу (LCP, INP). Права на сайт Google проверяет по
 * ads.txt и meta google-adsense-account в layout. Очередь window.adsbygoogle
 * работает и до загрузки скрипта, поэтому ручные блоки ничего не теряют.
 */
export const ADS_IDLE_DELAY_MS = 4000;

export const ADS_EVENTS = ["pointerdown", "keydown", "touchstart", "scroll"] as const;

export function adsLoaderScript(client: string): string {
  const src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
  return (
    `(function(w,d){var done=false,ev=${JSON.stringify(ADS_EVENTS)};` +
    `function load(){if(done)return;done=true;ev.forEach(function(e){w.removeEventListener(e,load)});` +
    `var s=d.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src=${JSON.stringify(src)};d.head.appendChild(s)}` +
    `ev.forEach(function(e){w.addEventListener(e,load,{passive:true})});` +
    `function idle(){setTimeout(function(){w.requestIdleCallback?w.requestIdleCallback(load,{timeout:2000}):load()},${ADS_IDLE_DELAY_MS})}` +
    `d.readyState==='complete'?idle():w.addEventListener('load',idle,{once:true})})(window,document);`
  );
}
