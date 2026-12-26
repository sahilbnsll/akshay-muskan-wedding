import { isPlaceholder } from "@/config/wedding";
/** Copy from the config. Unfilled [placeholders] are visibly marked so none is missed. */
export const Copy = ({ children }: { children: string }) => (isPlaceholder(children) ? <span className="placeholder">{children}</span> : <>{children}</>);
