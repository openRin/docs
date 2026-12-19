export function buildLightboxClientSnippet(lightboxHref?: string): string {
  if (!lightboxHref) return "";
  const escapedHref = JSON.stringify(lightboxHref);
  return `
var lightboxPromise=null;
function isEligibleLightboxImg(img){
  if(!img||img.tagName!=="IMG")return false;
  if(!img.closest(".rin-prose"))return false;
  if(img.closest("a"))return false;
  if(img.hasAttribute("data-no-lightbox"))return false;
  var src=img.getAttribute("src")||"";
  if(/shields\\.io|deploy\\.workers\\.cloudflare\\.com/i.test(src))return false;
  if(!img.complete||img.naturalWidth===0)return false;
  return true;
}
function triggerDocsLightbox(img){
  if(!lightboxPromise){
    lightboxPromise=import(${escapedHref}).catch(function(err){
      lightboxPromise=null;
      throw err;
    });
  }
  lightboxPromise.then(function(mod){
    if(mod&&typeof mod.openDocsLightbox==="function"){
      mod.openDocsLightbox(img);
    }
  }).catch(function(){});
}
document.querySelectorAll(".rin-prose img[data-rin-lightbox-target], .rin-prose img").forEach(function(img){
  if(img.closest("a")||img.hasAttribute("data-no-lightbox"))return;
  var src=img.getAttribute("src")||"";
  if(/shields\\.io|deploy\\.workers\\.cloudflare\\.com/i.test(src))return;
  if(!img.hasAttribute("tabindex"))img.setAttribute("tabindex","0");
  if(!img.hasAttribute("role"))img.setAttribute("role","button");
  if(!img.hasAttribute("aria-haspopup"))img.setAttribute("aria-haspopup","dialog");
});
document.addEventListener("click",function(ev){
  var target=ev.target;
  if(!target||target.tagName!=="IMG")return;
  if(!isEligibleLightboxImg(target))return;
  ev.preventDefault();
  triggerDocsLightbox(target);
});
document.addEventListener("keydown",function(ev){
  if(ev.key!=="Enter"&&ev.key!==" ")return;
  var target=ev.target;
  if(!target||target.tagName!=="IMG")return;
  if(!isEligibleLightboxImg(target))return;
  ev.preventDefault();
  triggerDocsLightbox(target);
});`;
}
