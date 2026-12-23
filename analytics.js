/* Shared privacy controls for home, project, category and legal pages. */
(() => {
  'use strict';
  const src = document.currentScript?.src;
  if (!src) return;
  const root = new URL('./', src);
  const key = 'seislerart-statistik-v1';
  const labels = [['impressum','Impressum'],['datenschutz','Datenschutz'],['agb','AGB'],['einstellungen','Datenschutz-Einstellungen']];
  const isPreview = window.parent !== window || /preview/i.test(location.search);
  let decision = null;
  try { decision = localStorage.getItem(key); } catch {}
  let token = '', enabled = false, notice = null, loaded = false;
  const footer = document.querySelector('footer');
  if (footer && !footer.querySelector('.legal-links')) {
    const links = document.createElement('span');
    links.className = 'legal-links';
    links.style.cssText = 'display:flex;gap:8px 18px;flex-wrap:wrap;align-items:center';
    for (const [id,label] of labels) {
      const a = document.createElement('a');
      a.href = new URL('rechtliches.html#'+id, root).href;
      a.textContent = label;
      if (id === 'einstellungen') a.dataset.privacySettings = '';
      links.append(a);
    }
    footer.append(links);
    footer.style.flexWrap = 'wrap';footer.style.gap = '12px';
  }
  function status() {
    document.querySelectorAll('[data-privacy-status]').forEach(el => {
      el.textContent = !enabled ? 'Die Besucherstatistik ist derzeit nicht aktiv.' :
        decision === 'yes' ? 'Besucherstatistik erlaubt.' : decision === 'no' ? 'Besucherstatistik abgelehnt.' : 'Noch keine Auswahl – Statistik deaktiviert.';
    });
  }
  function load() {
    if (isPreview || !enabled || decision !== 'yes' || loaded || !/^[a-f0-9]{32}$/i.test(token)) return;
    if (document.querySelector('script[data-cf-beacon]')) return;
    loaded = true;
    const s = document.createElement('script');
    s.defer = true;s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.dataset.cfBeacon = JSON.stringify({token});
    document.head.append(s);
  }
  function choose(v) {
    decision = v;
    try {localStorage.setItem(key,v);} catch {
      // Avoid loading statistics if consent cannot be reliably persisted.
      decision = 'no'; notice?.remove(); notice = null; status(); return;
    }
    notice?.remove();notice = null;status();
    if (v === 'no' && loaded) {location.reload();return;}
    if (v === 'yes') load();
  }
  function show() {
    if (isPreview || !enabled || notice) return;
    notice = document.createElement('aside');
    notice.setAttribute('aria-label','Datenschutz-Einstellungen');
    notice.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);width:min(620px,calc(100% - 28px));max-height:calc(100vh - 32px);overflow:auto;z-index:10000;background:#f7f5f0;color:#303530;border:1px solid #cdd5c9;border-radius:12px;padding:16px 20px;box-shadow:0 6px 24px #20251d28;font:14px/1.5 system-ui,sans-serif';
    const title=document.createElement('strong');title.textContent='Freiwillige Besucherstatistik';
    const p=document.createElement('p');p.style.margin='8px 0 12px';
    p.textContent='Wir verwenden Cloudflare Web Analytics zur Verbesserung unserer Website. Die Statistik ist ohne Ihre Zustimmung deaktiviert und verwendet keine Tracking-Cookies. ';
    const info=document.createElement('a'); info.href=new URL('rechtliches.html#datenschutz',root).href;info.textContent='Datenschutz';info.style.color='#435b40';p.append(info);
    const actions=document.createElement('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
    for(const [v,t] of [['no','Ablehnen'],['yes','Erlauben']]){
      const b=document.createElement('button');b.type='button';b.textContent=t;
      b.style.cssText='font:inherit;flex:1;min-width:115px;padding:10px 14px;background:#fff;color:#303530;border:1px solid #526c50;border-radius:6px;cursor:pointer';
      b.onclick=()=>choose(v);actions.append(b);
    }
    notice.append(title,p,actions);document.body.append(notice);
  }
  if (!isPreview) document.addEventListener('click',e=>{
    const el=e.target.closest?.('[data-privacy-settings]');
    if(el && enabled){e.preventDefault();show();}
  });
  if(isPreview)return;
  // Existing V74 configuration is respected; V73 lacks the token, so use the
  // known V74 default only when the property has not yet been saved.
  fetch(new URL('site.json',root),{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('config');return r.json();}).then(s=>{
    token = typeof s.analyticsToken === 'string' ? s.analyticsToken : 'd0c5436e00dd43789c79e852f9505038';
    enabled = s.analyticsEnabled !== false && /^[a-f0-9]{32}$/i.test(token);
    status();if(!enabled)return;
    if(decision === 'yes')load();else if(decision !== 'no')show();
  }).catch(()=>{status();});
})();
