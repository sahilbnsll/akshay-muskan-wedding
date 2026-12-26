"use client";
import Image from "next/image";
import { useRef } from "react";
import { domAnimation, LazyMotion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import * as m from "framer-motion/m";
import { wedding } from "@/config/wedding";

type Photo = (typeof wedding.venue.photos)[number];
/** A photograph that keeps moving a little inside its frame while the page scrolls past. */
function Window({ photo }: { photo: Photo }) {
  const ref = useRef<HTMLLIElement>(null), still = useReducedMotion(), { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] }), y = useTransform(scrollYProgress, [0, 1], still ? ["0%", "0%"] : ["-7%", "7%"]);
  return <li ref={ref}><div className="vphoto-in"><m.div style={{ y, scale: 1.16 }}><Image src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} sizes="(max-width: 760px) 90vw, 45vw" /></m.div></div></li>;
}
/** The real place, in photographs. */
export const VenuePhotos = () => <LazyMotion features={domAnimation} strict><ul className="vphotos">{wedding.venue.photos.map((p) => <Window key={p.src} photo={p} />)}</ul></LazyMotion>;
