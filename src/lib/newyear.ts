/** Новогоднее поздравление: показ 24.12.2026 – 10.01.2027, выключается само. */
export const NEWYEAR_FROM = "2026-12-24T00:00:00+06:00";
export const NEWYEAR_UNTIL = "2027-01-10T23:59:59+06:00";
export const NEWYEAR_KEY = "newyear-2027-closed";

/**
 * Инлайн-скрипт перед баннером: выставляет на <html> атрибут data-newyear до
 * отрисовки (без сдвига макета) и закрывает баннер по крестику насовсем.
 */
export function newYearScript(): string {
  return `(function(){var d=document.documentElement,n=Date.now();
if(n<${Date.parse(NEWYEAR_FROM)}||n>${Date.parse(NEWYEAR_UNTIL)})return;
try{if(localStorage.getItem(${JSON.stringify(NEWYEAR_KEY)}))return}catch(e){}
d.setAttribute("data-newyear","");
document.addEventListener("click",function(e){
if(!e.target.closest||!e.target.closest("[data-newyear-close]"))return;
d.removeAttribute("data-newyear");
try{localStorage.setItem(${JSON.stringify(NEWYEAR_KEY)},"1")}catch(x){}
})})();`;
}
