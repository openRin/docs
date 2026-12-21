import { createHash } from "node:crypto";
import { withBase } from "../core/paths.ts";
import { buildLightboxClientSnippet } from "./client-lightbox.ts";
import { buildMermaidClientSnippet, resolveMermaidClientConfig } from "./client-mermaid.ts";
import { DOCS_SEARCH_CLIENT_SNIPPET } from "./client-search.ts";
import { DOCS_VARS_CLIENT_SNIPPET } from "./client-vars.ts";
import { DOCS_WIZARD_CLIENT_SNIPPET } from "./client-wizard.ts";
import type { DocsMermaidConfig } from "./types.ts";

export const THEME_INIT_SCRIPT = `(function(){try{var m=localStorage.getItem("rin-docs-theme")||"auto";var d=m==="dark"||(m==="auto"&&window.matchMedia("(prefers-color-scheme:dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.dataset.colorMode=d?"dark":"light";r.dataset.themeMode=m}catch(e){}})();`;

function buildClientScriptBody(mermaidSnippet: string, lightboxSnippet: string): string {
  return `(function(){
var root=document.documentElement;
var mq=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;

function applyThemeMode(mode){
  var m=mode==="light"||mode==="dark"?mode:"auto";
  var isDark=m==="dark"||(m==="auto"&&mq&&mq.matches);
  root.classList.toggle("dark",Boolean(isDark));
  root.dataset.colorMode=isDark?"dark":"light";
  root.dataset.themeMode=m;
  try{localStorage.setItem("rin-docs-theme",m);}catch(e){}
  document.querySelectorAll("[data-rin-mode]").forEach(function(btn){
    btn.setAttribute("aria-pressed",btn.getAttribute("data-rin-mode")===m?"true":"false");
  });
  refreshMermaidTheme();
}

try{applyThemeMode(localStorage.getItem("rin-docs-theme")||"auto");}catch(e){}

if(mq&&mq.addEventListener){
  mq.addEventListener("change",function(){
    if(root.dataset.themeMode==="auto")applyThemeMode("auto");
  });
}

document.querySelectorAll("[data-rin-theme-toggle]").forEach(function(themeBtn){
  themeBtn.addEventListener("click",function(){
    applyThemeMode(root.classList.contains("dark")?"light":"dark");
  });
});

document.querySelectorAll("[data-rin-mode]").forEach(function(btn){
  btn.addEventListener("click",function(){
    applyThemeMode(btn.getAttribute("data-rin-mode")||"auto");
  });
});

document.querySelectorAll("[data-rin-dropdown]").forEach(function(dd){
  var trigger=dd.querySelector("[data-rin-dropdown-trigger]");
  if(!trigger)return;
  trigger.addEventListener("click",function(e){
    e.stopPropagation();
    var open=dd.getAttribute("data-open")==="true";
    document.querySelectorAll("[data-rin-dropdown]").forEach(function(other){
      other.setAttribute("data-open","false");
      var ot=other.querySelector("[data-rin-dropdown-trigger]");
      if(ot)ot.setAttribute("aria-expanded","false");
    });
    dd.setAttribute("data-open",open?"false":"true");
    trigger.setAttribute("aria-expanded",open?"false":"true");
  });
});
document.addEventListener("click",function(){
  document.querySelectorAll("[data-rin-dropdown]").forEach(function(dd){
    dd.setAttribute("data-open","false");
    var t=dd.querySelector("[data-rin-dropdown-trigger]");
    if(t)t.setAttribute("aria-expanded","false");
  });
});

var drawer=document.querySelector("[data-rin-mobile-drawer]");
var backdrop=document.querySelector("[data-rin-mobile-backdrop]");
var menuBtn=document.querySelector("[data-rin-menu-toggle]");
var closeDrawerBtn=document.querySelector("[data-rin-mobile-close]");
function setDrawer(open){
  if(!drawer)return;
  drawer.setAttribute("data-open",open?"true":"false");
  if(backdrop)backdrop.setAttribute("data-open",open?"true":"false");
  if(menuBtn)menuBtn.setAttribute("aria-expanded",open?"true":"false");
  document.body.style.overflow=open?"hidden":"";
}
if(menuBtn)menuBtn.addEventListener("click",function(){
  setDrawer(drawer&&drawer.getAttribute("data-open")!=="true");
});
if(closeDrawerBtn)closeDrawerBtn.addEventListener("click",function(){setDrawer(false);});
if(backdrop)backdrop.addEventListener("click",function(){setDrawer(false);});

function copyText(text,btn){
  var done=function(){
    btn.setAttribute("data-copied","true");
    var prev=btn.textContent;
    btn.textContent=btn.getAttribute("data-copied-label")||"Copied";
    setTimeout(function(){
      btn.removeAttribute("data-copied");
      btn.textContent=prev;
    },1600);
  };
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done).catch(function(){});
  }
}

document.querySelectorAll(".rin-prose pre, [data-rin-copy-snippet]").forEach(function(el){
  if(el.tagName==="PRE"&&(el.getAttribute("data-language")||"").toLowerCase()==="mermaid")return;
  var codeEl=el.querySelector("code");
  if(!codeEl)return;
  var host=el;
  if(el.tagName==="PRE"){
    var parent=el.parentElement;
    if(parent&&parent.classList.contains("rin-code-block")){
      host=parent;
    }else if(el.parentNode){
      var wrap=document.createElement("div");
      wrap.className="rin-code-block";
      el.parentNode.insertBefore(wrap,el);
      wrap.appendChild(el);
      host=wrap;
    }
  }
  if(host.querySelector(":scope > .rin-copy-btn"))return;
  var btn=document.createElement("button");
  btn.type="button";
  btn.className="rin-copy-btn";
  btn.textContent=root.lang==="zh"?"复制":"Copy";
  btn.setAttribute("data-copied-label",root.lang==="zh"?"已复制":"Copied");
  btn.addEventListener("click",function(){copyText(codeEl.textContent||"",btn);});
  host.appendChild(btn);
});

var tocCard=document.querySelector("[data-rin-toc]");
var tocLinks=Array.prototype.slice.call(document.querySelectorAll("[data-rin-toc] a[href^='#']"));
if(tocLinks.length>0){
  var tocItems=tocLinks.map(function(a){
    var id=decodeURIComponent(a.getAttribute("href").slice(1));
    var el=document.getElementById(id);
    return el?{link:a,target:el}:null;
  }).filter(Boolean);
  var activeTocLink=null;
  var setActiveToc=function(nextLink){
    if(nextLink===activeTocLink)return;
    activeTocLink=nextLink;
    tocLinks.forEach(function(a){a.classList.toggle("is-active",a===nextLink);});
    if(tocCard&&nextLink&&tocCard.scrollHeight>tocCard.clientHeight){
      var top=nextLink.offsetTop;
      var bottom=top+nextLink.offsetHeight;
      var viewTop=tocCard.scrollTop;
      var viewBottom=viewTop+tocCard.clientHeight;
      if(top<viewTop+12){
        tocCard.scrollTop=Math.max(0,top-12);
      }else if(bottom>viewBottom-12){
        tocCard.scrollTop=bottom-tocCard.clientHeight+12;
      }
    }
  };
  var headerEl=document.querySelector(".rin-docs-header");
  var updateActiveToc=function(){
    if(tocItems.length===0)return;
    var atBottom=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2;
    if(atBottom){
      setActiveToc(tocItems[tocItems.length-1].link);
      return;
    }
    var offset=(headerEl?Math.ceil(headerEl.getBoundingClientRect().height):108)+20;
    var current=tocItems[0].link;
    for(var i=0;i<tocItems.length;i++){
      if(tocItems[i].target.getBoundingClientRect().top<=offset){
        current=tocItems[i].link;
      }else{
        break;
      }
    }
    setActiveToc(current);
  };
  var tocRaf=0;
  var scheduleTocUpdate=function(){
    if(tocRaf)return;
    tocRaf=window.requestAnimationFrame(function(){
      tocRaf=0;
      updateActiveToc();
    });
  };
  window.addEventListener("scroll",scheduleTocUpdate,{passive:true});
  window.addEventListener("resize",scheduleTocUpdate,{passive:true});
  window.addEventListener("hashchange",scheduleTocUpdate);
  updateActiveToc();
}

function getFocusable(container){
  if(!container)return [];
  return Array.prototype.slice.call(container.querySelectorAll(
    'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
  )).filter(function(el){
    return !el.hidden&&el.offsetParent!==null;
  });
}

function trapFocus(e,container){
  if(e.key!=="Tab"||!container)return;
  var focusable=getFocusable(container);
  if(focusable.length===0){e.preventDefault();return;}
  var first=focusable[0],last=focusable[focusable.length-1];
  if(e.shiftKey){
    if(document.activeElement===first||!container.contains(document.activeElement)){
      e.preventDefault();last.focus();
    }
  }else{
    if(document.activeElement===last||!container.contains(document.activeElement)){
      e.preventDefault();first.focus();
    }
  }
}

${mermaidSnippet}

${DOCS_SEARCH_CLIENT_SNIPPET}

${DOCS_VARS_CLIENT_SNIPPET}

${DOCS_WIZARD_CLIENT_SNIPPET}

${lightboxSnippet}
})();`;
}

export function buildDocsClientAsset(
  base: string,
  mermaid?: boolean | DocsMermaidConfig,
  lightboxHref?: string,
): {
  path: string;
  href: string;
  content: string;
} {
  const snippet = buildMermaidClientSnippet(resolveMermaidClientConfig(mermaid));
  const lightboxSnippet = buildLightboxClientSnippet(lightboxHref);
  const body = buildClientScriptBody(snippet, lightboxSnippet);
  const hash = createHash("sha256").update(body).digest("hex").slice(0, 8);
  const relPath = `assets/docs.${hash}.js`;
  return {
    path: relPath,
    href: withBase(base, relPath),
    content: body,
  };
}
