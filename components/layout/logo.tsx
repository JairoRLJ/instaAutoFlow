import { cn } from "@/lib/utils"

export function Logo({ stacked = false, className }: { stacked?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-mono text-sm font-extrabold tracking-wider", stacked && "flex-col gap-2 text-center text-[11px] leading-tight", className)}>
      <span className="logo-core shrink-0" aria-hidden="true" />
      <span>INSTA{stacked && <br />}<span className="grad-text">{"//"}</span>AUTO{stacked && <br />}FLOW</span>
    </span>
  )
}
