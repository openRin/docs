export const DOCS_WIZARD_CLIENT_SNIPPET = `(function(){
var wiz=document.querySelector("[data-rin-deploy-wizard]");
if(!wiz)return;
var cfg;
try{cfg=JSON.parse(wiz.getAttribute("data-rin-wizard-config")||"{}");}catch(e){return;}
var isZh=Boolean(cfg.isZh);
var wizKey=cfg.wizardStorageKey||"openrin-deploy-wizard-v1";
var varsKey=cfg.varsStorageKey||"openrin-docs-vars-v1";
var defDomain=cfg.defaultSiteDomain||"blog.example.com";
var defWorker=cfg.defaultWorkerName||"my-rin-blog";

function normHost(raw){
  var s=String(raw||"").trim();
  return s?s.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\\/\\//,"").replace(/[/?#].*$/,"").replace(/\\/+$/,"").trim():"";
}
function normWorker(raw){
  var s=String(raw||"").trim();
  return s?s.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\\/\\//,"").replace(/\\.workers\\.dev(?:\\/.*)?$/i,"").replace(/[/?#].*$/,"").replace(/^<|>$/g,"").trim():"";
}
function normRepo(raw){
  var s=String(raw||"").trim();
  if(!s)return null;
  if(/^git@github\\.com:/i.test(s)){s=s.replace(/^git@github\\.com:/i,"");}
  else if(/^(?:https?:\\/\\/|ssh:\\/\\/git@)/i.test(s)){
    if(!/^(?:https?:\\/\\/(?:www\\.)?|ssh:\\/\\/git@)github\\.com\\//i.test(s))return null;
    s=s.replace(/^(?:https?:\\/\\/(?:www\\.)?|ssh:\\/\\/git@)github\\.com\\//i,"");
  }else if(/^(?:www\\.)?github\\.com\\//i.test(s)){
    s=s.replace(/^(?:www\\.)?github\\.com\\//i,"");
  }
  s=s.replace(/[?#].*$/,"").replace(/^\\/+|\\/+$/g,"").replace(/\\.git$/i,"").replace(/\\/+$/g,"");
  var parts=s.split("/");
  if(parts.length!==2)return null;
  var owner=parts[0],repo=parts[1];
  if(!owner||!repo||repo==="."||repo==="..")return null;
  if(!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(owner))return null;
  if(!/^[A-Za-z0-9._-]{1,100}$/.test(repo))return null;
  return owner+"/"+repo;
}

function readVarsObj(){
  try{
    var raw=localStorage.getItem(varsKey);
    var obj=raw?JSON.parse(raw):{};
    return obj&&typeof obj==="object"?obj:{};
  }catch(e){return {};}
}
function writeVarField(key,val,defVal){
  try{
    var obj=readVarsObj();
    if(val&&val!==defVal)obj[key]=val;
    else delete obj[key];
    if(Object.keys(obj).length>0)localStorage.setItem(varsKey,JSON.stringify(obj));
    else localStorage.removeItem(varsKey);
  }catch(e){}
  try{window.dispatchEvent(new CustomEvent("rin-docs-vars-updated",{detail:{source:"wizard"}}));}catch(e){}
}

function readState(){
  var st={mode:"recommended",githubRepo:"",done:{}};
  try{
    var p=JSON.parse(localStorage.getItem(wizKey)||"null");
    if(!p||typeof p!=="object")return st;
    if(p.mode==="minimal"||p.mode==="recommended")st.mode=p.mode;
    if(typeof p.githubRepo==="string"){var nr=normRepo(p.githubRepo);if(nr)st.githubRepo=nr;}
    if(p.done&&typeof p.done==="object"){for(var i=1;i<=5;i++)if(p.done[String(i)])st.done[String(i)]=true;}
  }catch(e){}
  return st;
}
function writeState(st){try{localStorage.setItem(wizKey,JSON.stringify(st));}catch(e){}}

var q=function(sel){return wiz.querySelector(sel);};
var qa=function(sel){return Array.prototype.slice.call(wiz.querySelectorAll(sel));};
var state=readState();
var domainInp=q('[data-rin-wizard-input="siteDomain"]');
var workerInp=q('[data-rin-wizard-input="workerName"]');
var repoInp=q('[data-rin-wizard-input="githubRepo"]');
var repoStatus=q("[data-rin-wizard-repo-status]");
var focusRepoBtn=q("[data-rin-wizard-focus-repo]");
var tokenLink=q("[data-rin-wizard-token-link]");
var tokenLabel=q("[data-rin-wizard-token-label]");
var permsSummary=q("[data-rin-wizard-perms-summary]");
var setupLink=q("[data-rin-wizard-setup-link]");
var setupUrlEl=q("[data-rin-wizard-setup-url]");
var domainValEl=q('[data-rin-wizard-value="siteDomain"]');
var progressEl=q("[data-rin-wizard-progress]");
var resetBtn=q("[data-rin-wizard-reset]");
var modeBtns=qa("[data-rin-wizard-mode]");
var repoLinks=qa("[data-rin-wizard-repo-link]");
var recOnlyEls=qa("[data-rin-wizard-recommended-only]");
var domainField=q('[data-rin-wizard-field="siteDomain"]');
var workerField=q('[data-rin-wizard-field="workerName"]');
var defaultRepoHint=repoStatus?repoStatus.textContent||"":"";

function focusRepoInput(){
  if(!repoInp)return;
  repoInp.scrollIntoView({behavior:"smooth",block:"center"});
  setTimeout(function(){
    repoInp.focus();repoInp.select();
    repoInp.classList.remove("is-attention");
    void repoInp.offsetWidth;
    repoInp.classList.add("is-attention");
    setTimeout(function(){repoInp.classList.remove("is-attention");},1100);
  },120);
}

var REPO_META={
  secrets:{path:"/settings/secrets/actions",zh:"Actions Secrets",en:"Actions Secrets"},
  variables:{path:"/settings/variables/actions",zh:"Actions Variables",en:"Actions Variables"},
  workflow:{path:"/actions/workflows/deploy.yml",zh:"deploy.yml",en:"deploy.yml"}
};

function render(syncInputs){
  var vars=readVarsObj();
  var siteDomain=normHost(vars.siteDomain||"");
  var workerName=normWorker(vars.workerName||"");
  var isMin=state.mode==="minimal";

  wiz.setAttribute("data-mode",state.mode);
  modeBtns.forEach(function(b){
    var active=b.getAttribute("data-rin-wizard-mode")===state.mode;
    b.classList.toggle("is-active",active);
    b.setAttribute("aria-checked",active?"true":"false");
  });
  if(domainField)domainField.hidden=isMin;
  if(workerField)workerField.hidden=!isMin;
  recOnlyEls.forEach(function(el){el.hidden=isMin;});

  if(syncInputs){
    if(domainInp)domainInp.value=siteDomain&&siteDomain!==defDomain?siteDomain:"";
    if(workerInp)workerInp.value=workerName&&workerName!==defWorker?workerName:"";
    if(repoInp)repoInp.value=state.githubRepo||"";
  }

  var rawRepo=repoInp?repoInp.value.trim():state.githubRepo;
  var validRepo=rawRepo?normRepo(rawRepo):null;
  if(repoStatus){
    repoStatus.classList.remove("is-valid","is-error");
    if(!rawRepo){repoStatus.textContent=defaultRepoHint;}
    else if(validRepo){repoStatus.classList.add("is-valid");repoStatus.textContent=isZh?"已关联仓库：github.com/"+validRepo:"Linked: github.com/"+validRepo;}
    else{repoStatus.classList.add("is-error");repoStatus.textContent=isZh?"请输入 owner/repo 或完整 GitHub 仓库链接":"Use owner/repo or a full GitHub repository URL";}
  }
  if(focusRepoBtn)focusRepoBtn.hidden=Boolean(state.githubRepo);

  var permCount=isMin?(cfg.minimalPermCount||3):(cfg.recommendedPermCount||8);
  if(tokenLink)tokenLink.setAttribute("href",isMin?cfg.minimalTokenUrl:cfg.recommendedTokenUrl);
  if(tokenLabel){
    tokenLabel.textContent=isZh
      ?"一键生成 API Token（"+(isMin?"最小化 ":"推荐 ")+permCount+" 项权限）"
      :"Create Pre-filled Token ("+(isMin?"Minimal":"Recommended")+" · "+permCount+" perms)";
  }
  if(permsSummary){
    permsSummary.textContent=isZh?"查看将自动勾选的 "+permCount+" 项权限":"View "+permCount+" pre-selected permissions";
  }

  var activeRepo=state.githubRepo;
  repoLinks.forEach(function(a){
    var kind=a.getAttribute("data-rin-wizard-repo-link")||"secrets";
    var m=REPO_META[kind]||REPO_META.secrets;
    var lbl=a.querySelector("[data-rin-wizard-repo-btn-label]");
    if(activeRepo){
      a.setAttribute("href","https://github.com/"+activeRepo+m.path);
      a.setAttribute("target","_blank");
      a.setAttribute("rel","noopener noreferrer");
      a.removeAttribute("aria-disabled");
      a.classList.remove("is-needs-repo");
      if(lbl)lbl.textContent=isZh?"打开 "+activeRepo+" 的 "+m.zh:"Open "+m.en+" for "+activeRepo;
    }else{
      a.setAttribute("href","#rin-wiz-github-repo");
      a.removeAttribute("target");a.removeAttribute("rel");
      a.setAttribute("aria-disabled","true");
      a.classList.add("is-needs-repo");
      if(lbl)lbl.textContent=isZh?"先在第 1 步填写仓库，直达 "+m.zh:"Fill repo in Step 1 to open "+m.en;
    }
  });

  var effDomain=siteDomain||defDomain;
  var effWorker=workerName||defWorker;
  if(domainValEl){
    domainValEl.textContent=effDomain;
    domainValEl.classList.toggle("is-customized",Boolean(siteDomain&&siteDomain!==defDomain));
  }
  var setupUrl=isMin?"https://"+effWorker+".workers.dev/admin/setup":"https://"+effDomain+"/admin/setup";
  var isCustomTarget=isMin?Boolean(workerName&&workerName!==defWorker):Boolean(siteDomain&&siteDomain!==defDomain);
  if(setupLink)setupLink.setAttribute("href",setupUrl);
  if(setupUrlEl){setupUrlEl.textContent=setupUrl;setupUrlEl.classList.toggle("is-customized",isCustomTarget);}

  var doneCount=0;
  for(var i=1;i<=5;i++){
    var k=String(i),isDone=Boolean(state.done[k]);
    if(isDone)doneCount++;
    var li=q('[data-rin-wizard-step="'+k+'"]'),btn=q('[data-rin-wizard-step-toggle="'+k+'"]');
    if(li)li.classList.toggle("is-done",isDone);
    if(btn)btn.setAttribute("aria-pressed",isDone?"true":"false");
  }
  if(progressEl){
    progressEl.textContent=isZh?doneCount+" / 5 已完成":doneCount+" / 5 done";
    progressEl.classList.toggle("is-complete",doneCount===5);
  }
  if(resetBtn)resetBtn.hidden=doneCount===0&&!state.githubRepo;
}

modeBtns.forEach(function(btn){
  btn.addEventListener("click",function(){
    var m=btn.getAttribute("data-rin-wizard-mode");
    if(m!=="minimal"&&m!=="recommended")return;
    state.mode=m;writeState(state);render(false);
  });
});

function bindVarInput(inp,key,normFn,defVal){
  if(!inp)return;
  inp.addEventListener("input",function(){writeVarField(key,normFn(inp.value),defVal);render(false);});
  inp.addEventListener("blur",function(){var n=normFn(inp.value);inp.value=n&&n!==defVal?n:"";writeVarField(key,n,defVal);render(false);});
}
bindVarInput(domainInp,"siteDomain",normHost,defDomain);
bindVarInput(workerInp,"workerName",normWorker,defWorker);

if(repoInp){
  repoInp.addEventListener("input",function(){
    var nr=normRepo(repoInp.value.trim());
    state.githubRepo=nr||"";writeState(state);render(false);
  });
  repoInp.addEventListener("blur",function(){
    var nr=normRepo(repoInp.value);
    if(nr){repoInp.value=nr;state.githubRepo=nr;writeState(state);}
    render(false);
  });
}

if(focusRepoBtn)focusRepoBtn.addEventListener("click",focusRepoInput);
repoLinks.forEach(function(a){
  a.addEventListener("click",function(e){if(!state.githubRepo){e.preventDefault();focusRepoInput();}});
});

qa("[data-rin-wizard-step-toggle]").forEach(function(btn){
  btn.addEventListener("click",function(){
    var k=btn.getAttribute("data-rin-wizard-step-toggle");
    if(!k)return;
    if(state.done[k])delete state.done[k];
    else state.done[k]=true;
    writeState(state);render(false);
  });
});

qa("[data-rin-wizard-copy]").forEach(function(btn){
  btn.addEventListener("click",function(){
    var from=btn.getAttribute("data-rin-wizard-copy-from");
    var srcEl=from?q('[data-rin-wizard-value="'+from+'"]'):null;
    var text=srcEl?(srcEl.textContent||"").trim():(btn.getAttribute("data-rin-wizard-copy")||"");
    if(!text)return;
    var span=btn.querySelector("[data-rin-copy-text]");
    var done=function(){
      btn.setAttribute("data-copied","true");
      if(span){var prev=span.textContent;span.textContent=btn.getAttribute("data-copied-label")||"Copied";setTimeout(function(){btn.removeAttribute("data-copied");span.textContent=prev;},1500);}
    };
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done).catch(function(){fallbackCopy(text,done);});
    }else{fallbackCopy(text,done);}
  });
});

function fallbackCopy(text,done){
  try{
    var ta=document.createElement("textarea");
    ta.value=text;ta.setAttribute("readonly","");ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.select();
    if(document.execCommand&&document.execCommand("copy"))done();
    document.body.removeChild(ta);
  }catch(e){}
}

if(resetBtn)resetBtn.addEventListener("click",function(){state.done={};state.githubRepo="";writeState(state);render(true);});
window.addEventListener("rin-docs-vars-updated",function(e){if(!e||!e.detail||e.detail.source!=="wizard")render(true);});
window.addEventListener("storage",function(e){if(e.key===varsKey||e.key===wizKey){state=readState();render(true);}});
render(true);
})();`;
