/* Shared static SEO generator, usable in the CMS and in Node.js. */
(function(root){
'use strict';
const domain='https://seislerart.ch/';
const defaults={title:'seislerART – Lasergravur & Handwerk im Sensebezirk',description:'Individuelle Lasergravuren, personalisierte Geschenke, Holz- und Metallarbeiten aus Wünnewil im Kanton Freiburg. Persönliche Einzelstücke nach Wunsch.'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safePath=v=>String(v??'').split('/').map(encodeURIComponent).join('/');
const slug=v=>String(v??'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,90);
const compact=v=>String(v??'').replace(/\s+/g,' ').trim();
const summary=v=>{let s=compact(v);return s.length>157?s.slice(0,154).replace(/\s+\S*$/,'')+'…':s};
const projectSlug=p=>slug(p.seo?.slug)||slug(p.title)+'-'+slug(p.id).slice(0,8);
const catSlug=c=>slug(c.seo?.slug)||slug(c.name);
const ppath=p=>'projekte/'+projectSlug(p)+'/';
const cpath=c=>'kategorien/'+catSlug(c)+'/';
const isVisible=(p,site)=>p.visible!==false && site.categories.find(c=>c.name===p.category)?.visible!==false && site.pages.find(c=>c.id==='projekte')?.visible!==false;
const projectMeta=p=>({title:compact(p.seo?.title)||p.title+' | seislerART Wünnewil',description:compact(p.seo?.description)||summary(p.description)||p.title+' – Projekt von seislerART aus Wünnewil im Sensebezirk.',index:p.seo?.index!==false});
const catMeta=c=>({title:compact(c.seo?.title)||c.name+' | seislerART Sensebezirk',description:compact(c.seo?.description)||summary(c.text)||c.name+' – ausgewählte individuelle Projekte von seislerART in Wünnewil, Kanton Freiburg.',index:c.seo?.index!==false});
const alt=(p,src)=>compact(p.imageAlt?.[src])||p.title;
function img(p,src,{thumb=false,interactive=false,prefix=''}={}){
 const m=p.imageInfo?.[src];const path=thumb&&m?.thumb?'thumbs/'+src:src;
 return '<img src="'+esc(prefix+safePath(path))+'" alt="'+esc(alt(p,src))+'" loading="lazy" decoding="async"'+(m?.width&&m?.height?' width="'+Number(thumb&&m.thumb?m.thumbWidth:m.width)+'" height="'+Number(thumb&&m.thumb?m.thumbHeight:m.height)+'"':'')+(interactive?' tabindex="0" role="button" aria-label="Foto vergrössern"':'')+'/>';
}
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
function metadata(m,url,image,schema){
 return '<!-- SEO:BEGIN -->\n<title>'+esc(m.title)+'</title>\n<meta name="description" content="'+esc(m.description)+'">\n<link rel="canonical" href="'+esc(url)+'">\n<meta name="robots" content="'+(m.index===false?'noindex,follow':'index,follow')+'">\n<meta property="og:type" content="website">\n<meta property="og:locale" content="de_CH">\n<meta property="og:site_name" content="seislerART">\n<meta property="og:title" content="'+esc(m.title)+'">\n<meta property="og:description" content="'+esc(m.description)+'">\n<meta property="og:url" content="'+esc(url)+'">\n'+(image?'<meta property="og:image" content="'+esc(domain+safePath(image))+'">\n<meta name="twitter:card" content="summary_large_image">\n':'')+'<script type="application/ld+json">'+json(schema)+'</script>\n<!-- SEO:END -->';
}
const org={'@type':'Organization','@id':domain+'#organisation',name:'seislerART',url:domain,logo:domain+'site-0.png'};
const breadcrumb=(name,url,cat)=>({'@type':'BreadcrumbList',itemListElement:[{name:'Startseite',item:domain},...(cat?[{name:cat.name,item:domain+cpath(cat)}]:[]),{name,item:url}].map((v,i)=>({'@type':'ListItem',position:i+1,...v}))});
function page(meta,url,image,schema,body){
 return '<!doctype html><html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+metadata(meta,url,image,{'@context':'https://schema.org','@graph':[org,...schema]})+'<link rel="icon" href="../../icon-website-32.png"><link rel="stylesheet" href="../../seo-pages.css"></head><body><header><a href="../../"><img width="190" src="../../site-0.png" alt="seislerART"></a><nav><a href="../../#leistungen">Dienstleistungen</a><a href="../../#projekte">Projekte</a><a href="../../#kontakt">Kontakt</a></nav></header><main>'+body+'</main><footer>© seislerART <a href="../../#kontakt">Kontakt</a></footer></body></html>';
}
function categories(site,projects){
 return [...site.categories,...[...new Set(projects.map(p=>p.category))].filter(name=>!site.categories.some(c=>c.name===name)).map(name=>({name}))].filter(c=>c.visible!==false&&projects.some(p=>p.category===c.name));
}
function card(p,labels){
 return '<details class="project" data-cat="'+esc(p.category)+'"><summary>'+(p.images[0]?img(p,p.images[0],{thumb:true}):'')+'<h3>'+esc(p.title)+'</h3><small>'+esc(p.category)+' · '+p.images.length+' '+esc(labels.photos)+' · '+esc(labels.open)+'</small></summary><div class="photos"><p>'+esc(p.description)+'</p><p><a class="seo-detail-link" href="'+ppath(p)+'">Projektseite ansehen ↗</a></p>'+p.images.map(src=>img(p,src,{interactive:true})).join('')+'</div></details>';
}
function generate({index,site,projects,hero,contact}){
 const visible=projects.filter(p=>isVisible(p,site)).sort((a,b)=>Number(!!b.featured)-Number(!!a.featured));
 const cats=categories(site,visible), files={}, paths=[], urls=[domain], used=new Set();
 const claim=path=>{if(used.has(path))throw Error('SEO: doppelte Seitenadresse '+path);used.add(path)};
 const put=(path,html,include)=>{claim(path);files[path+'index.html']=html;paths.push(path+'index.html');if(include)urls.push(domain+path)};
 for(const c of cats){
 const path=cpath(c),url=domain+path,m=catMeta(c),ps=visible.filter(p=>p.category===c.name);
 const body='<section><p class="eyebrow"><a href="../../#projekte">Projekte</a> / '+esc(c.name)+'</p><h1>'+esc(c.name)+'</h1>'+(c.text?'<p>'+esc(c.text)+'</p>':'')+'<div class="gallery">'+ps.map(p=>'<a class="tile" href="../../'+ppath(p)+'">'+(p.images[0]?img(p,p.images[0],{thumb:true,prefix:'../../'}):'')+'<h2>'+esc(p.title)+'</h2><p>'+esc(summary(p.description))+'</p></a>').join('')+'</div><a class="button" href="../../#kontakt">Kontakt aufnehmen</a></section>';
 put(path,page(m,url,ps[0]?.images[0],[breadcrumb(c.name,url),{'@type':'CollectionPage',name:c.name,url,description:m.description}],body),m.index);
 }
 for(const p of visible){
 const path=ppath(p),url=domain+path,m=projectMeta(p),c=cats.find(c=>c.name===p.category);
 const body='<section><p class="eyebrow"><a href="../../#projekte">Projekte</a>'+(c?' / <a href="../../'+cpath(c)+'">'+esc(c.name)+'</a>':'')+'</p><h1>'+esc(p.title)+'</h1><p class="description">'+esc(p.description)+'</p><div class="photos">'+p.images.map(src=>'<a href="../../'+esc(safePath(src))+'">'+img(p,src,{prefix:'../../'})+'</a>').join('')+'</div><a class="button" href="../../#kontakt">Kontakt aufnehmen</a><p><a href="../../#projekte">← Weitere Projekte</a></p></section>';
 put(path,page(m,url,p.images[0],[breadcrumb(p.title,url,c),{'@type':'WebPage',name:p.title,url,description:m.description,image:p.images.map(v=>domain+safePath(v)),publisher:{'@id':org['@id']}}],body),m.index);
 }
 const homeMeta={title:compact(site.seo?.title)||defaults.title,description:compact(site.seo?.description)||defaults.description};
 const orgDetails={...org,...(contact.email?{email:contact.email}:{}),...(contact.phone?{telephone:contact.phone}:{})};
 const schema={'@context':'https://schema.org','@graph':[orgDetails,{'@type':'WebSite',name:'seislerART',url:domain,inLanguage:'de-CH',publisher:{'@id':org['@id']}},...(site.pages.find(p=>p.id==='leistungen')?.visible===false?[]:site.services.map(s=>({'@type':'Service',name:s.title,description:s.text,provider:{'@id':org['@id']}})))]};
 const block=metadata(homeMeta,domain,hero.image,schema);
 if(index.includes('<!-- SEO:BEGIN -->'))index=index.replace(/<!-- SEO:BEGIN -->[\s\S]*?<!-- SEO:END -->/,()=>block);
 else index=index.replace(/<title>[\s\S]*?<\/title>/,()=>block).replace(/<meta content="[^"]*" name="description"\/>/,'');
 const links='<nav class="seo-category-links" aria-label="Projektkategorien">'+cats.map(c=>'<a href="'+cpath(c)+'">'+esc(c.name)+'</a>').join('')+'</nav>';
 const gallery='<div class="gallery" id="gallery">'+visible.map(p=>card(p,site.labels)).join('')+'</div>';
 index=index.replace(/<div class="gallery" id="gallery">[\s\S]*?<button id="more"/,()=>gallery+'<button id="more"');
 if(index.includes('<!-- SEO:LINKS -->'))index=index.replace(/<!-- SEO:LINKS -->[\s\S]*?<!-- SEO:LINKS-END -->/,()=> '<!-- SEO:LINKS -->'+links+'<!-- SEO:LINKS-END -->');
 else index=index.replace(gallery,()=> '<!-- SEO:LINKS -->'+links+'<!-- SEO:LINKS-END -->'+gallery);
 // Update static text, including the current hero image, for crawlers without JS.
 index=index.replace(/(<section class="hero"><div><p class="eyebrow">)[\s\S]*?(<\/p><h1>)/,(_,a,b)=>a+esc(site.hero.eyebrow)+b)
 .replace(/(<\/h1><p>)[\s\S]*?(<\/p><a class="button" href="#projekte">)/,(_,a,b)=>a+esc(site.hero.text)+b)
 .replace(/(<section class="hero">[\s\S]*?<\/div><img )[^>]+>/,(_,a)=>a+'alt="seislerART – Titelbild" src="'+esc(safePath(hero.image))+'" fetchpriority="high"/>');
 index=index.replace(/(<div class="services">)[\s\S]*?(<\/div><\/section>)/,(_,a,b)=>a+site.services.map(s=>'<article><h3>'+esc(s.title)+'</h3><p>'+esc(s.text)+'</p></article>').join('')+b);
 const h=site.hero.heading;if(h!=='Aus Ideen\nentstehen Unikate.')index=index.replace(/(<section class="hero">[\s\S]*?<h1>)[\s\S]*?<\/h1>/,(_,a)=>a+esc(h).replace(/\n/g,'<br>')+'</h1>');
 else index=index.replace(/(<section class="hero">[\s\S]*?<h1>)[\s\S]*?<\/h1>/,(_,a)=>a+'Aus Ideen<br/>entstehen <em>Unikate.</em></h1>');
 files['index.html']=index;files['robots.txt']='User-agent: *\nAllow: /\n\nSitemap: '+domain+'sitemap.xml\n';
 files['sitemap.xml']='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+esc(u)+'</loc></url>').join('\n')+'\n</urlset>\n';
 files['seo-generated.json']=JSON.stringify(paths.sort(),null,2)+'\n';
 return files;
}
const api={defaults,slug,projectSlug,catSlug,ppath,cpath,isVisible,projectMeta,catMeta,alt,img,generate};
if(typeof module!=='undefined')module.exports=api;else root.SeislerSEO=api;
})(typeof window!=='undefined'?window:globalThis);
