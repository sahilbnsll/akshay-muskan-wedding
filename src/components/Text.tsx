import { isPlaceholder } from "@/config/wedding";
/** Copy from the config. A line that is still waiting for its words says so plainly: guests never see [square brackets]. */
export const Copy = ({ children }: { children: string }) => <>{isPlaceholder(children) ? "To be announced" : children}</>;
