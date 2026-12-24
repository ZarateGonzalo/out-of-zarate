import fs from 'node:fs';
import { marked } from 'marked';

const read = path => fs.readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
const site = JSON.parse(read('site.json'));
const esc = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const topics = { Money: 'Fraud, financial schemes and the business of deception.', Society: 'Social trends, incentives and unintended consequences.', Power: 'Influence, manipulation and those who bend the rules.' };
const icons = {
 YouTube: '<rect x="1" y="4" width="22" height="16" rx="5" fill="currentColor"/><path d="m10 8 6 4-6 4z" fill="#021007"/>',
 Instagram: '<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
 TikTok: '<path fill="currentColor" d="M14 2h4c0 3 2 5 5 5v4a9 9 0 0 1-5-2v8a7 7 0 1 1-8-7v4a3 3 0 1 0 4 3z"/>'
};
const svg = path => `<svg aria-hidden="true" viewBox="0 0 24 24">${path}</svg>`;
const social = Object.entries(icons).map(([name, icon]) => site.social[name]
 ? `<a href="${esc(site.social[name])}" aria-label="${name}">${svg(icon)}</a>`
 : `<span role="img" aria-label="${name} (profile not configured)" title="${name}">${svg(icon)}</span>`).join('');
const brand = '<a href="index.html" class="brand">› OUT OF ZARATE ›_</a>';
function page(title, body) {
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | Out of Zarate</title><link rel="stylesheet" href="assets/site.css"></head><body><header>${brand}<nav aria-label="Main"><a href="videos.html">Videos</a><a href="essays.html">Essays</a><a href="search.html" aria-label="Search">${svg('<g fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></g>')}</a></nav></header><main>${body}</main><footer><div>${brand}<br><small>Scams. Society. Power. Human nature.</small></div><nav aria-label="Social media">${social}</nav></footer></body></html>`;
}
function write(name, html) {
 const path = 'docs/' + name;
 if (!fs.existsSync(path) || read(path) !== html) fs.writeFileSync(path, html);
}
const formatDate = date => new Date(date+'T00:00:00Z').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'2-digit',timeZone:'UTC'});
let count = 0;
for (const file of fs.readdirSync('posts').filter(name => name.endsWith('.md'))) {
 const slug = file.slice(0,-3);
 if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw Error('Use a lowercase hyphenated filename: '+file);
 const target = 'essay-'+slug+'.html';
 if (fs.existsSync('docs/'+target)) continue;
 const match = read('posts/'+file).replaceAll('\r\n','\n').match(/^---\n([\s\S]+?)\n---\n([\s\S]*)$/);
 if (!match) throw Error('Missing front matter: '+file);
 const meta = Object.fromEntries(match[1].split('\n').map(line=>line.match(/^([^:]+):\s*(.+)$/)?.slice(1) ?? []));
 if (!meta.title || !Object.hasOwn(topics,meta.topic) || !/^\d{4}-\d\d-\d\d$/.test(meta.date) || new Date(meta.date).toISOString().slice(0,10)!==meta.date) throw Error('Invalid post metadata: '+file);
 const record = Buffer.from(JSON.stringify({...meta,target})).toString('base64');
 const article = `<article><p class="meta"><a href="essays.html">Essays</a> / <a href="topic-${meta.topic}.html">${meta.topic}</a></p><h1>${esc(meta.title)}</h1><time>${formatDate(meta.date)}</time>${marked.parse(match[2])}</article>`;
 write(target,page(meta.title,article)+ '\n<!--post:'+record+'-->');
 count++;
}
// Index the published snapshots, not mutable source files.
const posts = fs.readdirSync('docs').filter(f=>/^essay-.*\.html$/.test(f)).map(f=>{
 const record = read('docs/'+f).match(/<!--post:([A-Za-z0-9+/=]+)-->$/);
 if (!record) throw Error('Missing published metadata in '+f);
 return JSON.parse(Buffer.from(record[1],'base64').toString());
}).sort((a,b)=>b.date.localeCompare(a.date)||a.target.localeCompare(b.target));
const rows = items => '<div class="rows">'+items.map(p=>`<a href="${p.target}"><b aria-hidden="true">▤</b> ${esc(p.title)} ${p.date ? `<time datetime="${p.date}">${formatDate(p.date)}</time>` : ""}</a>`).join('')+'</div>';
const card = v => `<a href="video-${v.id}.html"><img src="assets/${v.id}.png" alt=""><strong>${esc(v.title)}</strong></a>`;
const cards = '<div class="cards">'+site.videos.map(card).join('')+'</div>';
const archive = (title,body)=>`<section class="archive"><h1>// ${esc(title)}</h1>${body}</section>`;
for (const [name,desc] of Object.entries(topics)) write('topic-'+name+'.html',page(name,archive(name,'<p>'+desc+'</p>'+rows(posts.filter(p=>p.topic===name)))));
for (const v of site.videos) write('video-'+v.id+'.html',page(v.title,`<article><p class="meta"><a href="videos.html">Videos</a> / Case notes</p><h1>${esc(v.title)}</h1><img width="640" src="assets/${v.id}.png" alt=""><p>${esc(v.summary)}</p>${v.url?`<a class="button" href="${esc(v.url)}">▶ Watch video</a>`:'<p class="meta">Sample entry · Video not published yet.</p>'}</article>`));
write('videos.html',page('Videos',archive('Videos',cards)));
write('essays.html',page('Essays',archive('Essays',rows(posts))));
const searchRows = rows(posts.concat(site.videos.map(v=>({target:'video-'+v.id+'.html',title:v.title}))));
write('search.html',page('Search',archive('Search','<label for="query">Find essays and videos by title</label><input id="query" type="search" autofocus>'+searchRows+'<p id="empty" hidden>No matching titles.</p><script src="assets/search.js"></script>')));
write('index.html',page('Home',`<section class="hero"><h1>› HOW THE SYSTEM<br>GETS EXPLOITED.</h1><p>Real cases. Incentives. Human nature.</p><a class="button" href="video-${site.videos[0].id}.html">▶ Watch Latest</a></section><section><h2>// Latest Videos</h2>${cards}</section><section class="pattern"><img src="assets/eye.png" alt="An eye engraved on currency"><div><h2>// THE PATTERN</h2><p>Different years. Different people.<br>The same incentives.</p>A look at the systems, loopholes and human behaviors that keep producing the same stories — over and over again.</div></section><section><h2 class="rule">// TOPICS</h2><div class="topics">${Object.entries(topics).map(([n,d])=>`<a href="topic-${n}.html"><img src="assets/${n.toLowerCase()}.png" alt=""><h3>${n}</h3><p>${d}</p></a>`).join('')}</div></section><section class="latest"><div class="bar"><h2>// Latest Essays</h2><a href="essays.html">All Essays →</a></div>${rows(posts.slice(0,3))}</section>`));
console.log(`Published ${count} new essays; ${posts.length} in archive.`);


