import { CONSENT_REQUIRED_REGIONS } from "../config/site";

/** Ключ localStorage с выбором посетителя: "denied" — отказ от аналитики и рекламных cookies. */
export const CONSENT_KEY = "24zdorovie-consent";

/**
 * Скрипт Consent Mode, выполняется до любых хитов. Порядок по документации Google
 * (developers.google.com/tag-platform/security/guides/consent): default без region
 * действует для всех, не попавших в региональный; побеждает самый конкретный.
 *  - без region: granted; denied, если включён GPC (navigator.globalPrivacyControl)
 *    или посетитель сам отказался (CONSENT_KEY=denied);
 *  - ЕЭЗ, Великобритания, Швейцария (CONSENT_REQUIRED_REGIONS): всегда denied.
 * `update` Google между страницами не хранит, поэтому выбор читаем из localStorage на
 * каждой странице. Описание для людей — страница privacy, держать синхронно.
 */
export function consentInitScript(): string {
  return (
    `window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments)};` +
    `var __g=navigator.globalPrivacyControl===true,__s=null;try{__s=localStorage.getItem(${JSON.stringify(CONSENT_KEY)})}catch(e){}` +
    `var __v=(__g||__s==='denied')?'denied':'granted';` +
    `gtag('consent','default',{ad_storage:__v,ad_user_data:__v,ad_personalization:__v,analytics_storage:__v});` +
    `gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify([...CONSENT_REQUIRED_REGIONS])}});`
  );
}
