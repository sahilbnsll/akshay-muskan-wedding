import { FLOWERS, type Flower } from "@/lib/wishes";

/** One flower cut out of the florist's sheet (decor/flowers.webp: 8 views across, 12 kinds down). */
export const FlowerPicture = ({ kind, view = 0, className = "" }: { kind: Flower; view?: number; className?: string }) => <span className={`flower ${className}`} style={{ backgroundPosition: `${(view / 7) * 100}% ${(FLOWERS[kind].row / 11) * 100}%` }} aria-hidden />;
