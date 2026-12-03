const $ = s => document.querySelector(s);
const page = document.body.dataset.page;
const make = (tag, text = '', cls = '') => {const e=document.createElement(tag);e.textContent=text;e.className=cls;return e;};
const add = (parent, tag, text, cls) => {const e=make(tag,text,cls);parent.append(e);return e;};
function link(parent,label,url){if(!url)return;try{const u=new URL(url,location.href);if(!['http:','https:','mailto:'].includes(u.protocol))return;const a=add(parent,'a',label);a.href=u.href;return a;}catch{}}
function heading(parent,text){const h=add(parent,'h2',text);h.id=text.toLowerCase().replace(/[^a-z0-9]+/g,'-');const a=link(h,'↗','#'+h.id);a.className='anchor';a.setAttribute('aria-label','Link to '+text);return h;}
function entry(parent,x){const a=add(parent,'article','','entry');add(a,'h3',x.title);return a;}
function para(parent,text,cls){if(text)add(parent,'p',text,cls);}
function meta(...parts){return parts.filter(Boolean).join(' · ');}
function toggle(button,panel){const open=panel.classList.toggle('open');button.setAttribute('aria-expanded',String(open));}
$('#menu').onclick=()=>toggle($('#menu'),$('#navlinks'));$('#follow').onclick=()=>toggle($('#follow'),$('#social'));
try{document.body.classList.toggle('dark',localStorage.getItem('theme')==='dark')}catch{}
$('#theme').onclick=()=>{const dark=document.body.classList.toggle('dark');try{localStorage.setItem('theme',dark?'dark':'light')}catch{}};
document.querySelectorAll('#navlinks a').forEach(a=>{if(a.getAttribute('href')===page+'.html'){a.classList.add('active');a.setAttribute('aria-current','page')}});
$('#year').textContent=new Date().getFullYear();
async function load(){try{
 const response=await fetch('profile.json',{cache:'no-store'});if(!response.ok)throw Error('HTTP '+response.status);const p=await response.json();
 $('.brand').textContent=p.site_title||p.name+'’s Portfolio';$('#name').textContent=p.name;$('#footer-name').textContent=p.name;$('#intro').textContent=p.title+'. '+p.introduction;document.title=({index:'About me',cv:'CV',projects:'Projects',publications:'Publications'}[page])+' | '+p.name;
 if(p.photo){const img=document.createElement('img');img.src=p.photo;img.alt=p.name;img.onerror=()=>{$('#avatar').textContent='MA'};$('#avatar').replaceChildren(img)}
 Object.entries(p.links||{}).forEach(([label,url])=>{if(!url)return;const icons={Email:'✉',GitHub:'⌘',LinkedIn:'in',ORCID:'iD','Google Scholar':'♧',CV:'↓'};const a=link($('#social'),label,label==='Email'&&!url.startsWith('mailto:')?'mailto:'+url:url);if(a){const i=make('span',icons[label]||'↗','social-icon');i.setAttribute('aria-hidden','true');a.prepend(i)}});
 const m=$('#content');m.replaceChildren();
 if(page==='index'){add(m,'h1','About me');para(m,p.about);para(m,p.about_extra);heading(m,'Research interests');para(m,'My research interests include the following areas:');for(const x of p.research||[]){add(m,'h3',x.title);const ul=add(m,'ul');add(ul,'li',x.description)}heading(m,'Research collaboration');para(m,p.contact_message);}
 if(page==='publications'){add(m,'h1','Publications');const pubs=p.publications||[];for(const [label,items] of [['Journal articles',pubs.filter(x=>x.type!=='Conference Paper')],['Conference papers',pubs.filter(x=>x.type==='Conference Paper')]]){if(!items.length)continue;heading(m,label);for(const x of items){const a=entry(m,x);para(a,x.authors);para(a,meta(x.venue,x.year),'meta');para(a,x.description);if(x.doi)para(a,'DOI: '+x.doi,'meta');link(a,'Read publication ↗',x.url)}}}
 if(page==='projects'){add(m,'h1','Projects');for(const x of p.projects||[]){const a=entry(m,x);para(a,x.tag,'meta');para(a,x.description);para(a,x.details);if(x.url){link(a,'View application ↗',x.url);add(a,'br')}link(a,'About the programme ↗',x.programme_url)}}
 if(page==='cv'){add(m,'h1','CV');if(p.links?.CV)link(m,'Download CV ↗',p.links.CV);heading(m,'Education');const ul=add(m,'ul');add(ul,'li',meta(p.degree,p.university,'Currently pursuing'));heading(m,'Work experience');for(const x of p.experience||[]){const a=entry(m,x);para(a,meta(x.company,x.period,x.location),'meta');para(a,x.description)}heading(m,'Licenses and certifications');for(const x of p.certifications||[]){const a=entry(m,x);para(a,meta(x.issuer,x.date),'meta');if(x.credential_id)para(a,'Credential ID: '+x.credential_id,'meta');link(a,'View credential ↗',x.url)}heading(m,'Technical skills');const skills=add(m,'ul');for(const x of p.skills||[])add(skills,'li',x)}
}catch(e){$('#content').replaceChildren(make('h1','Unable to load profile'),make('p','Check that profile.json is valid and uploaded next to index.html. Open the site through GitHub Pages or a local HTTP server.'));console.error(e)}}
load();
