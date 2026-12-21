import type { DocsVariablesConfig } from "./types.ts";

export const DEFAULT_VARS_STORAGE_KEY = "openrin-docs-vars-v1";

export function serializeVarsClientConfig(config: DocsVariablesConfig, isZh: boolean): string {
  return JSON.stringify({
    storageKey: config.storageKey || DEFAULT_VARS_STORAGE_KEY,
    tooltip: isZh ? "点击自定义为你的真实配置" : "Click to customize with your own value",
    fields: config.fields.map((f) => ({
      key: f.key,
      defaultValue: f.defaultValue,
      aliases: f.aliases ? [...f.aliases] : [],
      normalize: f.normalize ?? "raw",
    })),
  });
}

/**
 * Synchronous body-end inline script for zero-FOUC hydration before the deferred
 * client bundle loads. Updates text nodes and active indicator immediately.
 */
export const VARS_INIT_SCRIPT = `(function(){try{var m=document.querySelector("[data-rin-vars-modal]");if(!m)return;var cfg=JSON.parse(m.getAttribute("data-rin-vars-config")||"{}");var raw=localStorage.getItem(cfg.storageKey||"openrin-docs-vars-v1");if(!raw)return;var vals=JSON.parse(raw);if(!vals||typeof vals!=="object")return;var fields=Array.isArray(cfg.fields)?cfg.fields:[];var count=0;for(var i=0;i<fields.length;i++){var f=fields[i],v=vals[f.key];if(typeof v==="string"&&v&&v!==f.defaultValue)count++;}if(!count)return;document.documentElement.setAttribute("data-rin-vars-active","true");document.querySelectorAll("[data-rin-vars-count]").forEach(function(b){b.textContent=String(count);b.hidden=false;});document.querySelectorAll(".rin-doc-var[data-rin-var]").forEach(function(el){var k=el.getAttribute("data-rin-var"),v=vals[k];if(typeof v==="string"&&v){el.textContent=v;el.classList.add("is-customized");}});}catch(e){}})();`;

export const DOCS_VARS_CLIENT_SNIPPET = `(function(){
var varsModal=document.querySelector("[data-rin-vars-modal]");
if(!varsModal)return;
var varsCfg;
try{varsCfg=JSON.parse(varsModal.getAttribute("data-rin-vars-config")||"{}");}catch(e){return;}
var storageKey=varsCfg.storageKey||"openrin-docs-vars-v1";
var tooltip=varsCfg.tooltip||"";
var fields=Array.isArray(varsCfg.fields)?varsCfg.fields:[];
if(!fields.length)return;

var fieldMap={};
var hrefPatterns=[];
fields.forEach(function(f){
  fieldMap[f.key]=f;
  var toks=[f.defaultValue].concat(Array.isArray(f.aliases)?f.aliases:[]);
  toks.forEach(function(t){
    if(typeof t!=="string"||!t)return;
    var clean=t.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&");
    hrefPatterns.push({token:clean,key:f.key});
    var enc=encodeURIComponent(clean);
    if(enc!==clean)hrefPatterns.push({token:enc,key:f.key});
  });
});
hrefPatterns.sort(function(a,b){return b.token.length-a.token.length;});

function normalizeVal(raw,mode){
  var s=String(raw||"").trim();
  if(!s)return "";
  if(mode==="host"){
    s=s.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\\/\\//,"");
    s=s.replace(/[/?#].*$/,"");
    s=s.replace(/\\/+$/,"");
    return s.trim();
  }
  if(mode==="identifier"){
    s=s.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\\/\\//,"");
    s=s.replace(/\\.workers\\.dev(?:\\/.*)?$/i,"");
    s=s.replace(/[/?#].*$/,"");
    s=s.replace(/^<|>$/g,"");
    return s.trim();
  }
  return s;
}

function readStoredVars(){
  var out={};
  try{
    var raw=localStorage.getItem(storageKey);
    if(!raw)return out;
    var parsed=JSON.parse(raw);
    if(!parsed||typeof parsed!=="object")return out;
    fields.forEach(function(f){
      if(typeof parsed[f.key]==="string"){
        var norm=normalizeVal(parsed[f.key],f.normalize);
        if(norm&&norm!==f.defaultValue)out[f.key]=norm;
      }
    });
  }catch(e){}
  return out;
}

function writeStoredVars(vals){
  try{
    var clean={};
    var count=0;
    fields.forEach(function(f){
      var norm=normalizeVal(vals[f.key]||"",f.normalize);
      if(norm&&norm!==f.defaultValue){clean[f.key]=norm;count++;}
    });
    if(count>0)localStorage.setItem(storageKey,JSON.stringify(clean));
    else localStorage.removeItem(storageKey);
  }catch(e){}
  try{window.dispatchEvent(new CustomEvent("rin-docs-vars-updated",{detail:{source:"modal"}}));}catch(e){}
}

function replaceHrefVars(origHref,vals){
  var next=origHref;
  for(var i=0;i<hrefPatterns.length;i++){
    var p=hrefPatterns[i];
    var v=vals[p.key];
    if(!v)continue;
    if(next.indexOf(p.token)!==-1){
      next=next.split(p.token).join(v);
    }
  }
  if(/^(?:https?:|mailto:|\\/)/i.test(next))return next;
  return origHref;
}

var resetBtn=varsModal.querySelector("[data-rin-vars-reset]");
var inputs=Array.prototype.slice.call(varsModal.querySelectorAll("[data-rin-vars-input]"));
var lastVarsFocus=null;

function applyVars(vals,syncInputs){
  var activeCount=0;
  fields.forEach(function(f){
    if(vals[f.key]&&vals[f.key]!==f.defaultValue)activeCount++;
  });
  if(activeCount>0)document.documentElement.setAttribute("data-rin-vars-active","true");
  else document.documentElement.removeAttribute("data-rin-vars-active");

  document.querySelectorAll("[data-rin-vars-count]").forEach(function(badge){
    badge.textContent=activeCount>0?String(activeCount):"";
    badge.hidden=activeCount===0;
  });

  if(resetBtn)resetBtn.disabled=activeCount===0;

  document.querySelectorAll(".rin-doc-var[data-rin-var]").forEach(function(el){
    var key=el.getAttribute("data-rin-var");
    var def=el.getAttribute("data-default")||(fieldMap[key]?fieldMap[key].defaultValue:"");
    var val=key&&vals[key]?vals[key]:"";
    if(val){
      el.textContent=val;
      el.classList.add("is-customized");
    }else{
      el.textContent=def;
      el.classList.remove("is-customized");
    }
    if(tooltip&&!el.getAttribute("title"))el.setAttribute("title",tooltip);
    if(!el.hasAttribute("tabindex"))el.setAttribute("tabindex","0");
    if(!el.hasAttribute("role"))el.setAttribute("role","button");
  });

  document.querySelectorAll("a[data-rin-var-href]").forEach(function(a){
    var orig=a.getAttribute("data-rin-var-href")||"";
    if(!orig)return;
    a.setAttribute("href",activeCount>0?replaceHrefVars(orig,vals):orig);
  });

  if(syncInputs){
    inputs.forEach(function(inp){
      var key=inp.getAttribute("data-rin-vars-input");
      inp.value=key&&vals[key]?vals[key]:"";
    });
  }
}

function collectInputVars(){
  var vals={};
  inputs.forEach(function(inp){
    var key=inp.getAttribute("data-rin-vars-input");
    var field=key?fieldMap[key]:null;
    if(!field)return;
    var norm=normalizeVal(inp.value,field.normalize);
    if(norm&&norm!==field.defaultValue)vals[key]=norm;
  });
  return vals;
}

function normalizeInputsDisplay(){
  inputs.forEach(function(inp){
    var key=inp.getAttribute("data-rin-vars-input");
    var field=key?fieldMap[key]:null;
    if(!field)return;
    var norm=normalizeVal(inp.value,field.normalize);
    inp.value=norm&&norm!==field.defaultValue?norm:"";
  });
}

function openVarsModal(focusKey){
  if(typeof setDrawer==="function")setDrawer(false);
  if(varsModal.hidden){
    lastVarsFocus=document.activeElement&&typeof document.activeElement.focus==="function"?document.activeElement:null;
  }
  var vals=readStoredVars();
  applyVars(vals,true);
  varsModal.hidden=false;
  document.body.style.overflow="hidden";
  var target=focusKey?varsModal.querySelector('[data-rin-vars-input="'+focusKey+'"]'):inputs[0];
  if(target){target.focus();target.select();}
}

function closeVarsModal(){
  if(varsModal.hidden)return;
  normalizeInputsDisplay();
  var vals=collectInputVars();
  writeStoredVars(vals);
  applyVars(vals,false);
  varsModal.hidden=true;
  document.body.style.overflow="";
  var ret=lastVarsFocus;
  lastVarsFocus=null;
  if(ret&&ret.isConnected&&typeof ret.focus==="function"){ret.focus();}
}

document.querySelectorAll("[data-rin-vars-trigger]").forEach(function(btn){
  btn.addEventListener("click",function(){openVarsModal();});
});

document.addEventListener("click",function(e){
  var el=e.target&&e.target.closest?e.target.closest(".rin-doc-var[data-rin-var]"):null;
  if(!el)return;
  var anchor=el.closest("a");
  if(anchor&&el.classList.contains("is-customized"))return;
  e.preventDefault();
  e.stopPropagation();
  openVarsModal(el.getAttribute("data-rin-var")||"");
});

document.addEventListener("keydown",function(e){
  if(!varsModal.hidden){
    if(e.key==="Tab"){
      trapFocus(e,varsModal);
      return;
    }
    if(e.key==="Escape"){
      e.preventDefault();
      closeVarsModal();
      if(e.stopImmediatePropagation)e.stopImmediatePropagation();
      return;
    }
  }
  if((e.key==="Enter"||e.key===" ")&&document.activeElement&&document.activeElement.classList&&document.activeElement.classList.contains("rin-doc-var")){
    e.preventDefault();
    openVarsModal(document.activeElement.getAttribute("data-rin-var")||"");
  }
});

varsModal.addEventListener("click",function(e){
  if(e.target===varsModal)closeVarsModal();
});
var closeBtn=varsModal.querySelector("[data-rin-vars-close]");
if(closeBtn)closeBtn.addEventListener("click",closeVarsModal);
var saveBtn=varsModal.querySelector("[data-rin-vars-save]");
if(saveBtn)saveBtn.addEventListener("click",closeVarsModal);

var form=varsModal.querySelector("[data-rin-vars-form]");
if(form){
  form.addEventListener("submit",function(e){
    e.preventDefault();
    closeVarsModal();
  });
}

inputs.forEach(function(inp){
  inp.addEventListener("input",function(){
    var vals=collectInputVars();
    writeStoredVars(vals);
    applyVars(vals,false);
  });
  inp.addEventListener("blur",function(){
    var key=inp.getAttribute("data-rin-vars-input");
    var field=key?fieldMap[key]:null;
    if(!field)return;
    var norm=normalizeVal(inp.value,field.normalize);
    inp.value=norm&&norm!==field.defaultValue?norm:"";
  });
});

if(resetBtn){
  resetBtn.addEventListener("click",function(){
    writeStoredVars({});
    applyVars({},true);
    if(inputs[0])inputs[0].focus();
  });
}

window.addEventListener("rin-docs-vars-updated",function(e){
  if(e&&e.detail&&e.detail.source==="modal")return;
  applyVars(readStoredVars(),!varsModal.hidden);
});

window.addEventListener("storage",function(e){
  if(e.key===storageKey)applyVars(readStoredVars(),!varsModal.hidden);
});

applyVars(readStoredVars(),true);
})();`;
