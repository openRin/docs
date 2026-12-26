export const DOCS_SEARCH_CLIENT_SNIPPET = `var modal=document.querySelector("[data-rin-search-modal]");
var searchInput=document.querySelector("[data-rin-search-input]");
var searchResults=document.querySelector("[data-rin-search-results]");
var searchEmpty=document.querySelector("[data-rin-search-empty]");
var searchIndexUrl=modal?modal.getAttribute("data-search-index"):"";
var cachedEntries=null;
var activeIdx=-1;
var lastSearchFocus=null;

function safeSearchUrl(raw){
  if(typeof raw!=="string")return null;
  var s=raw.trim();
  if(!s||/[\\u0000-\\u001f\\u007f]/.test(s))return null;
  if(s.charAt(0)==="/"){
    if(s.charAt(1)==="/"||s.charAt(1)==="\\\\")return null;
    return s;
  }
  if(/^https?:\\/\\//i.test(s)){
    try{
      var u=new URL(s);
      if(u.protocol==="http:"||u.protocol==="https:")return u.href;
    }catch(_err){
      return null;
    }
  }
  return null;
}

function appendHighlighted(parent,text,q){
  var s=text==null?"":String(text);
  if(!q){
    parent.appendChild(document.createTextNode(s));
    return;
  }
  var idx=s.toLowerCase().indexOf(q.toLowerCase());
  if(idx===-1){
    parent.appendChild(document.createTextNode(s));
    return;
  }
  if(idx>0)parent.appendChild(document.createTextNode(s.slice(0,idx)));
  var mark=document.createElement("mark");
  mark.textContent=s.slice(idx,idx+q.length);
  parent.appendChild(mark);
  if(idx+q.length<s.length)parent.appendChild(document.createTextNode(s.slice(idx+q.length)));
}

function renderResults(q){
  if(!searchResults||!cachedEntries)return;
  var query=q.trim().toLowerCase();
  if(!query){
    searchResults.textContent="";
    if(searchEmpty)searchEmpty.hidden=false;
    activeIdx=-1;
    return;
  }
  var tokens=query.split(/\\s+/).filter(Boolean);
  var scored=[];
  for(var i=0;i<cachedEntries.length;i++){
    var item=cachedEntries[i];
    if(!item||typeof item!=="object")continue;
    var href=safeSearchUrl(item.url);
    if(!href)continue;
    var title=typeof item.title==="string"?item.title:"";
    var section=typeof item.section==="string"?item.section:"";
    var excerpt=typeof item.excerpt==="string"?item.excerpt:"";
    var hay=(title+" "+section+" "+excerpt).toLowerCase();
    var ok=true;
    for(var t=0;t<tokens.length;t++){
      if(hay.indexOf(tokens[t])===-1){ok=false;break;}
    }
    if(!ok)continue;
    var score=0;
    if(title.toLowerCase().indexOf(query)!==-1)score+=10;
    if(section&&section.toLowerCase().indexOf(query)!==-1)score+=6;
    if(!section)score+=2;
    scored.push({title:title,section:section,excerpt:excerpt,href:href,score:score});
  }
  scored.sort(function(a,b){return b.score-a.score;});
  var top=scored.slice(0,12);
  if(searchEmpty)searchEmpty.hidden=top.length>0;
  searchResults.textContent="";
  var frag=document.createDocumentFragment();
  for(var j=0;j<top.length;j++){
    var row=top[j];
    var a=document.createElement("a");
    a.className="rin-search-item"+(j===0?" is-selected":"");
    a.setAttribute("href",row.href);
    var titleEl=document.createElement("div");
    titleEl.className="rin-search-item-title";
    appendHighlighted(titleEl,row.title,tokens[0]);
    if(row.section){
      titleEl.appendChild(document.createTextNode(" · "));
      appendHighlighted(titleEl,row.section,tokens[0]);
    }
    var excerptEl=document.createElement("div");
    excerptEl.className="rin-search-item-excerpt";
    appendHighlighted(excerptEl,row.excerpt,tokens[0]);
    a.appendChild(titleEl);
    a.appendChild(excerptEl);
    frag.appendChild(a);
  }
  searchResults.appendChild(frag);
  activeIdx=top.length>0?0:-1;
}

function openSearch(){
  if(!modal)return;
  if(modal.hidden){
    lastSearchFocus=document.activeElement&&typeof document.activeElement.focus==="function"?document.activeElement:null;
  }
  modal.hidden=false;
  document.body.style.overflow="hidden";
  if(searchInput){searchInput.focus();searchInput.select();}
  if(!cachedEntries&&searchIndexUrl){
    fetch(searchIndexUrl).then(function(r){return r.json();}).then(function(data){
      cachedEntries=Array.isArray(data)?data:[];
      if(searchInput&&searchInput.value)renderResults(searchInput.value);
    }).catch(function(){cachedEntries=[];});
  }
}

function closeSearch(){
  if(!modal||modal.hidden)return;
  modal.hidden=true;
  document.body.style.overflow="";
  var ret=lastSearchFocus;
  lastSearchFocus=null;
  if(ret&&ret.isConnected&&typeof ret.focus==="function"){ret.focus();}
}

document.querySelectorAll("[data-rin-search-trigger]").forEach(function(btn){
  btn.addEventListener("click",openSearch);
});
if(modal){
  modal.addEventListener("click",function(e){if(e.target===modal)closeSearch();});
  var closeBtn=modal.querySelector("[data-rin-search-close]");
  if(closeBtn)closeBtn.addEventListener("click",closeSearch);
}
if(searchInput){
  searchInput.addEventListener("input",function(){renderResults(searchInput.value);});
  searchInput.addEventListener("keydown",function(e){
    var items=searchResults?searchResults.querySelectorAll(".rin-search-item"):[];
    if(e.key==="ArrowDown"&&items.length>0){
      e.preventDefault();
      activeIdx=(activeIdx+1)%items.length;
    }else if(e.key==="ArrowUp"&&items.length>0){
      e.preventDefault();
      activeIdx=(activeIdx-1+items.length)%items.length;
    }else if(e.key==="Enter"&&activeIdx>=0&&items[activeIdx]){
      e.preventDefault();
      items[activeIdx].click();
      return;
    }else{return;}
    for(var i=0;i<items.length;i++)items[i].classList.toggle("is-selected",i===activeIdx);
  });
}

document.addEventListener("keydown",function(e){
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){
    e.preventDefault();
    if(modal&&!modal.hidden)closeSearch();else openSearch();
    return;
  }
  if(modal&&!modal.hidden){
    if(e.key==="Tab"){
      trapFocus(e,modal);
      return;
    }
    if(e.key==="Escape"){
      e.preventDefault();
      closeSearch();
      if(e.stopImmediatePropagation)e.stopImmediatePropagation();
      return;
    }
  }
  if(e.key==="Escape"){
    setDrawer(false);
    document.querySelectorAll("[data-rin-dropdown]").forEach(function(dd){
      dd.setAttribute("data-open","false");
      var t=dd.querySelector("[data-rin-dropdown-trigger]");
      if(t)t.setAttribute("aria-expanded","false");
    });
  }
});`;
