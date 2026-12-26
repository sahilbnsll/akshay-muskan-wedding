"use client";
import Image from "next/image";
import type { GalleryItem } from "@/config/wedding";
import { PortraitPicture, type PortraitPiece } from "../rooms/Portrait";

/** Something that hangs on the wall: a photograph from src/config/wedding.ts, or a painted portrait until there is one. */
export type Hung = { key: string; label: string; photo: GalleryItem & { src: string } } | { key: string; label: string; portrait: PortraitPiece };

export function FrameContent({ item, sizes, contain, onMissing }: { item: Hung; sizes: string; contain?: boolean; /** Called when a photograph cannot be loaded, so its frame can be taken down. */ onMissing?: () => void }) {
  if ("portrait" in item) return <PortraitPicture piece={item.portrait} />;
  return <Image src={item.photo.src} alt={item.photo.alt} fill sizes={sizes} style={{ objectFit: contain ? "contain" : "cover" }} onError={onMissing} />;
}
