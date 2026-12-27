import { unpack, unzip } from "./unpack";
/** Unpacks outfits away from the main thread, so scrolling never waits for a dress. */
const me = self as unknown as { onmessage: (e: MessageEvent<{ id: number; url: string }>) => void; postMessage: (m: unknown, t?: Transferable[]) => void };
me.onmessage = async ({ data: { id, url } }) => { try { const m = unpack(await unzip(url)); me.postMessage({ id, m }, [m.pos.buffer, m.nor.buffer, m.mat.buffer, m.bo.buffer, m.we.buffer, m.idx.buffer] as Transferable[]); } catch (e) { me.postMessage({ id, error: String(e) }); } };
