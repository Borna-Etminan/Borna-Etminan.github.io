(()=>{
const S=window.SITE,$=(s,r=document)=>r.querySelector(s),L=S.links,R=S.repos;
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ic={github:"GitHub",kaggle:"Kaggle",substack:"Substack",x:"X (Twitter)",telegram:"Telegram",huggingface:"Hugging Face",olio:"Olio",email:"Email"};
const tabs=[["home","Home"],["projects","Projects"],["book","Book"],["datasets","Datasets"],["notebooks","Notebooks"],["writing","Writing"],["contact","Contact"]];
const tags=a=>a&&a.length?`<div class="tags">${a.map(x=>`<span class="tag">${esc(x)}</span>`).join("")}</div>`:"";
const card=(c,badge)=>`<a class="card glass" href="${esc(c.u)}" target="_blank" rel="noopener"><div class="meta"><span class="badge">${esc(badge||"")}</span><span>↗</span></div><h3>${esc(c.t)}</h3><p>${esc(c.d||"")}</p>${tags(c.tags)}</a>`;
const pretty=n=>n.replace(/\.[a-z]+$/i,"").replace(/[-_]+/g," ").trim();

/* GitHub API with 15-min cache so visitors never hit rate limits */
async function gh(path){
  const k="gh:"+path;try{const c=JSON.parse(sessionStorage.getItem(k)||"null");if(c&&Date.now()-c.t<9e5)return c.d}catch(e){}
  const r=await fetch("https://api.github.com"+path);if(!r.ok)throw new Error(r.status);
  const d=await r.json();try{sessionStorage.setItem(k,JSON.stringify({t:Date.now(),d}))}catch(e){}return d;
}
const skeleton=n=>Array(n).fill('<div class="sk"></div>').join("");
async function repoItems(repo,kind){
  const skip=/^(readme|license|\.|index\.html|requirements)/i;
  const items=await gh(`/repos/${R.user}/${repo}/contents/`);
  return items.filter(i=>!skip.test(i.name)).map(i=>({t:pretty(i.name),d:i.type==="dir"?"Folder in the "+repo+" repository":"File in the "+kind+" collection",u:i.html_url,tags:[i.type==="dir"?"Folder":(i.name.split(".").pop()||"file").toUpperCase()]}));
}
async function fill(el,manual,repo,kind,kaggleUrl,emptyMsg){
  el.innerHTML=skeleton(3);let auto=[];
  try{auto=repo?await repoItems(repo,kind):[]}catch(e){}
  const all=[...manual.map(m=>({...m,_m:1})),...auto.filter(a=>!manual.some(m=>m.u===a.u))];
  el.innerHTML=all.length?all.map(c=>card(c,c._m?"Kaggle":"GitHub")).join(""):`<div class="state">${emptyMsg}<br><br><a class="btn p" href="${kaggleUrl}" target="_blank" rel="noopener">Open on Kaggle ↗</a></div>`;
}
const head=(e,t,d)=>`<p class="eyebrow">${e}</p><h2>${t}</h2><p class="lead">${d}</p>`;
const stat=(c,t)=>`<div class="glass card" style="flex-direction:row;align-items:center;justify-content:space-between"><div><b style="font:700 20px 'Space Grotesk'">${t}</b><p style="margin:0">${c}</p></div></div>`;

const V={
home:()=>`<section class="hero"><div><p class="eyebrow">Hello, I'm</p><h1 class="grad">${esc(S.name)}</h1><div class="typed" id="typed"></div><p class="lead">${esc(S.about)}</p>
<div class="btns"><a class="btn p" href="#projects">View my work</a><a class="btn" href="${L.github}" target="_blank" rel="noopener">GitHub ↗</a><a class="btn" href="${L.kaggle}" target="_blank" rel="noopener">Kaggle ↗</a></div></div>
<div class="avatar"><img src="assets/borna.jpg" alt="Portrait of Borna Etminan" width="640" height="640"></div></section>
<div class="stats">${S.stats.map(s=>`<div class="stat glass"><b>${esc(s.v)}</b><span>${esc(s.l)}</span></div>`).join("")}</div>
<section class="sec">${head("Leadership","What I do","Teaching and leading teams around Python, data and Harvard's CS50 for Persian speakers.")}<div class="grid">${S.roles.map(r=>card({t:r.title+" · "+r.org,d:r.text,u:r.url},"Role")).join("")}</div></section>
<section class="sec">${head("Toolbox","Skills","")}<div class="skills">${Object.entries(S.skills).map(([k,v])=>`<div class="card glass"><h3>${k}</h3>${tags(v)}</div>`).join("")}</div></section>
<section class="sec">${head("Credentials","Certificates","Harvard CS50, IBM and Kaggle — verified, click to open each one.")}<div class="grid">${S.certs.map(c=>`<a class="card glass" href="${c.u}" target="_blank" rel="noopener"><div class="meta"><span class="badge">${c.by} · ${c.y}</span><span>Score ${c.s}</span></div><h3>${esc(c.t)}</h3></a>`).join("")}</div></section>`,
projects:()=>`${head("Projects","Things I've built","Hand-picked work first, then every public repository, pulled live from GitHub.")}<div class="grid" id="pj"></div><section class="sec"><h2 style="font-size:26px">All public repositories</h2><div class="grid" id="pr">${skeleton(3)}</div></section>`,
book:()=>{const b=S.book;return `${head("Author","My book","")}<div class="book glass"><div class="cover"><img src="${b.cover}" alt="Cover of ${esc(b.title)}" onerror="this.remove()"><span>${esc(b.title)}</span></div><div><h2>${esc(b.title)}</h2><p class="lead">${esc(b.text)}</p><div class="btns">${b.links.map(l=>`<a class="btn ${l.primary?"p":""}" href="${l.u}" target="_blank" rel="noopener">${esc(l.l)}</a>`).join("")}</div></div></div>`},
datasets:()=>`${head("Kaggle","Datasets","Datasets I've published — Kaggle Expert tier.")}<div class="btns"><a class="btn p" href="https://www.kaggle.com/bornaetminan/datasets" target="_blank" rel="noopener">All datasets on Kaggle ↗</a><a class="btn" href="https://github.com/${R.user}/${R.datasets}" target="_blank" rel="noopener">Documentation on GitHub ↗</a></div><div class="grid" id="ds"></div>`,
notebooks:()=>`${head("Kaggle","Notebooks","Analyses and models — Kaggle Expert tier with 34 bronze medals.")}<div class="btns"><a class="btn p" href="https://www.kaggle.com/bornaetminan/code" target="_blank" rel="noopener">All notebooks on Kaggle ↗</a><a class="btn" href="https://github.com/${R.user}/${R.notebooks}" target="_blank" rel="noopener">Code copies on GitHub ↗</a></div><div class="grid" id="nb"></div>`,
writing:()=>`${head("Writing","Blogs & guides","Experiences with GitHub and Kaggle, and simple guides on what I learn.")}<div class="btns"><a class="btn p" href="${L.substack}" target="_blank" rel="noopener">Read on Substack ↗</a></div><section class="sec"><h2 style="font-size:26px">Blog posts</h2><div class="grid" id="bl"></div></section><section class="sec"><h2 style="font-size:26px">Guides</h2><div class="grid" id="gd"></div></section>`,
contact:()=>`${head("Contact","Let's talk","Open to collaborations, teaching and open-source projects.")}<div class="contact">${Object.keys(L).map(k=>`<a class="card glass" href="${L[k]}" ${k==="email"?"":'target="_blank" rel="noopener"'}><div><b>${ic[k]}</b><small>${esc(L[k].replace(/^(https?:\/\/(www\.)?|mailto:)/,""))}</small></div></a>`).join("")}</div>`
};
const after={
  home:()=>{const el=$("#typed");let i=0,j=0,del=0;(function t(){const w=S.typed[i];el.textContent=w.slice(0,j);if(!del&&j===w.length){del=1;return setTimeout(t,1600)}if(del&&j===0){del=0;i=(i+1)%S.typed.length}j+=del?-1:1;setTimeout(t,del?30:60)})()},
  projects:async()=>{$("#pj").innerHTML=S.projects.map(p=>card(p,"Featured")).join("");
    try{const skip=[R.user,R.user+".github.io",R.datasets,R.notebooks,R.blogs];const rs=(await gh(`/users/${R.user}/repos?per_page=100&sort=updated`)).filter(r=>!r.fork&&!skip.includes(r.name));
      $("#pr").innerHTML=rs.length?rs.map(r=>card({t:r.name.replace(/[-_]/g," "),d:r.description||"Public repository",u:r.html_url,tags:[r.language,r.stargazers_count?"★ "+r.stargazers_count:null].filter(Boolean)},"Repo")).join(""):`<div class="state">No other public repositories yet.</div>`}
    catch(e){$("#pr").innerHTML=`<div class="state">Couldn't load repositories right now.<br><br><a class="btn p" href="${L.github}?tab=repositories" target="_blank" rel="noopener">See them on GitHub ↗</a></div>`}},
  datasets:()=>fill($("#ds"),S.datasets,R.datasets,"datasets","https://www.kaggle.com/bornaetminan/datasets","Datasets will appear here."),
  notebooks:()=>fill($("#nb"),S.notebooks,R.notebooks,"notebooks","https://www.kaggle.com/bornaetminan/code","Notebooks will appear here."),
  writing:()=>{fill($("#bl"),[],R.blogs,"blog","https://substack.com/@bornaetminan","Posts live on Substack.");fill($("#gd"),[],R.guides,"guide",`https://github.com/${R.user}/${R.guides}`,"Guides will appear here.")}
};
$("#app").innerHTML=tabs.map(([k])=>`<section class="view" id="v-${k}"></section>`).join("");
$("#tabs").innerHTML=tabs.map(([k,n])=>`<a href="#${k}" data-k="${k}">${n}</a>`).join("");
const done={};
function route(){let k=location.hash.slice(1);if(!V[k])k="home";
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("on",v.id==="v-"+k));
  document.querySelectorAll("#tabs a").forEach(a=>a.classList.toggle("on",a.dataset.k===k));
  if(!done[k]){$("#v-"+k).innerHTML=V[k]();done[k]=1;after[k]&&after[k]()}
  $("#tabs").classList.remove("open");$(".burger").setAttribute("aria-expanded","false");scrollTo({top:0});document.title=(k==="home"?"":tabs.find(t=>t[0]===k)[1]+" · ")+"Borna Etminan"}
$(".burger").onclick=e=>{const o=$("#tabs").classList.toggle("open");e.currentTarget.setAttribute("aria-expanded",o)};
addEventListener("hashchange",route);route();$("#year").textContent="© "+new Date().getFullYear();
})();
