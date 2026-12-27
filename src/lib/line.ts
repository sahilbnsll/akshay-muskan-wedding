/**
 * The queue for everything that can wait. A server is free to ignore how urgent a browser says a file is, and ours sends all of them at
 * once: on mobile data sixty files then share one thin line and none of them arrives. So the page itself decides. What the guest is looking
 * at (a room, the still pictures of the clothes) goes straight out; the moving figures wait for it, and then come a few at a time.
 */
type Job = { go: () => Promise<unknown>; rank: number; n: number };
let urgent = 0, busy = 0, count = 0, quick = false; const jobs: Job[] = [];
function pump() {
  while ((quick || (!urgent && busy < 4)) && jobs.length) {
    let k = 0; for (let i = 1; i < jobs.length; i++) if (jobs[i].rank < jobs[k].rank || (jobs[i].rank === jobs[k].rank && jobs[i].n > jobs[k].n)) k = i;
    const [job] = jobs.splice(k, 1); busy++; void job.go().finally(() => { busy--; pump(); });
  }
}
/** Rank 0 goes first: what every figure needs. Among equals the newest goes first, because that is where the guest is now. */
export const later = <T>(get: () => Promise<T>, rank = 1) => new Promise<T>((yes, no) => { jobs.push({ rank, n: count++, go: () => get().then(yes, no) }); queueMicrotask(pump); });
/** Holds the queue until the returned function is called, or for at most twelve seconds. Where a picture is here in no time, nothing needs to wait. */
export function first() {
  let on = true; const from = performance.now(); urgent++;
  const end = () => { if (!on) return; on = false; clearTimeout(id); urgent--; quick = performance.now() - from < 220; pump(); }, id = setTimeout(end, 12000);
  return end;
}
