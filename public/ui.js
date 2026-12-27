export const $=s=>document.querySelector(s);
export const $$=s=>[...document.querySelectorAll(s)];
const paths={
  arrow:'M4 12h16m-7-7 7 7-7 7',
  bag:'M4 8h16l1 13H3ZM8 8V6a4 4 0 0 1 8 0v2',
  book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  bulb:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM10 21h4',
  close:'M6 6l12 12M18 6L6 18',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5M12 7v.5',
  reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
  send:'M3 3l18 9-18 9 3-9ZM6 12h15',
  spark:'M10 3q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9ZM19 2v6m-3-3h6m-3 12v4m-2-2h4'
};
export const icon=name=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
$$('dialog').forEach(d=>{
  d.querySelector('.close')?.addEventListener('click',()=>d.close());
  d.addEventListener('click',e=>{if(e.target===d) {
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  }});
});
let timeout;
export function toast(message) {
  let t=$('.toast');
  t.textContent=message;
  t.hidden=false;
  clearTimeout(timeout);
  timeout=setTimeout(()=>t.hidden=true,3800);
}
export async function api(path,body) {
  const r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
  const data=await r.json();
  if (!r.ok) throw new Error(data.error || 'Request failed.');
  return data;
}
export function load(key,fallback) {
  try {return JSON.parse(localStorage.getItem(key)) ?? fallback;} catch {return fallback;}
}
export function save(key,value) {
  try {localStorage.setItem(key,JSON.stringify(value));} catch {toast('Browser storage unavailable. Changes will last for this session.');}
}
