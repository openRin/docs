import { collectLightboxGallery, openLightbox } from "@openrin/ui/lightbox";

const LIGHTBOX_SELECTOR =
  '.rin-prose img:not([data-no-lightbox]):not([src*="shields.io"]):not([src*="deploy.workers.cloudflare.com"])';

export function openDocsLightbox(img: HTMLImageElement): void {
  const { items, index } = collectLightboxGallery(img, LIGHTBOX_SELECTOR);
  openLightbox(items, index, { lang: document.documentElement.lang });
}
