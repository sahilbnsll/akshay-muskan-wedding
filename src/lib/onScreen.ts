/** Watches one element come and go. A fast jump down the page reports several changes at once and only the last one is true now, so that is the one handed on. */
export const onScreen = (cb: (e: IntersectionObserverEntry) => void, options?: IntersectionObserverInit) => new IntersectionObserver((all) => cb(all[all.length - 1]), options);
