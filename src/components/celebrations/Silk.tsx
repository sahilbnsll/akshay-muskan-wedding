import { memo } from "react";

/** The silk that sweeps past between two rooms: a long dupatta caught by the wind. One finished picture for each ceremony (scripts/celebrations/silk.mjs), so a phone only has to move it. CelebrationStage.tsx moves it. */
export const Silk = memo(function Silk({ id }: { id: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/assets/celebrations/silk-${id}.webp`} width={1520} height={900} alt="" decoding="async" draggable={false} />;
});
