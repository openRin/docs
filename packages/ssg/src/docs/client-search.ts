export const DOCS_SEARCH_CLIENT_SNIPPET = `var modal=document.querySelector("[data-rin-search-modal]");
var searchInput=document.querySelector("[data-rin-search-input]");
var searchResults=document.querySelector("[data-rin-search-results]");
var searchEmpty=document.querySelector("[data-rin-search-empty]");
var searchIndexUrl=modal?modal.getAttribute("data-search-index"):"";
var cachedEntries=null;
var activeIdx=-1;
var lastSearchFocus=null;

function esc(s){
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function highlightMatch(text,q){
  if(!q)return esc(text);
  var idx=text.toLowerCase().indexOf(q.toLowerCase());
  if(idx===-1)return esc(text);
  return esc(text.slice(0,idx))+"<mark>"+esc(text.slice(idx,idx+q.length))+"</mark>"+esc(text.slice(idx+q.length));
}

function renderResults(q){
  if(!searchResults||!cachedEntries)return;
  var query=q.trim().toLowerCase();
  if(!query){
    searchResults.innerHTML="";
    if(searchEmpty)searchEmpty.hidden=false;
    activeIdx=-1;
    return;
  }
  var tokens=query.split(/\\s+/).filter(Boolean);
  var scored=[];
  for(var i=0;i<cachedEntries.length;i++){
    var item=cachedEntries[i];
    var hay=(item.title+" "+(item.section||"")+" "+item.excerpt).toLowerCase();
    var ok=true;
    for(var t=0;t<tokens.length;t++){
      if(hay.indexOf(tokens[t])===-1){ok=false;break;}
    }
    if(!ok)continue;
    var score=0;
    if(item.title.toLowerCase().indexOf(query)!==-1)score+=10;
    if(item.section&&item.section.toLowerCase().indexOf(query)!==-1)score+=6;
    if(!item.section)score+=2;
    scored.push({item:item,score:score});
  }
  scored.sort(function(a,b){return b.score-a.score;});
  var top=scored.slice(0,12);
  if(searchEmpty)searchEmpty.hidden=top.length>0;
  searchResults.innerHTML=top.map(function(row,idx){
    var it=row.item;
    var head=it.section?highlightMatch(it.title,tokens[0])+" · "+highlightMatch(it.section,tokens[0]):highlightMatch(it.title,tokens[0]);
    return '<a class="rin-search-item'+(idx===0?' is-selected':'')+'" href="'+esc(it.url)+'">'+
      '<div class="rin-search-item-title">'+head+'</div>'+
      '<div class="rin-search-item-excerpt">'+highlightMatch(it.excerpt,tokens[0])+'</div>'+
    '</a>';
  }).join("");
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
