"use client";
import { useSyncExternalStore } from "react";
/** Two small shared values: which section the guest is in, and the background music. */
function store<T>(first: T) {
  let now = first; const subs = new Set<() => void>();
  return { get: () => now, set: (v: T) => { if (v !== now) { now = v; subs.forEach((f) => f()); } }, on: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; }, first };
}
export const section = store("home");
export const useSection = () => useSyncExternalStore(section.on, section.get, () => section.first);
export type Music = { ready: boolean; on: boolean; toggle: () => void };
export const music = store<Music>({ ready: false, on: false, toggle: () => {} });
export const useMusic = () => useSyncExternalStore(music.on, music.get, () => music.first);
