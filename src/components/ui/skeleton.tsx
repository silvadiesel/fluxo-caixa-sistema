import { cn } from "cn"

// `span` em vez do `div` do shadcn: o skeleton entra no lugar de valores dentro de <p> e <b> sem quebrar o HTML.
function Skeleton({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="skeleton"
      className={cn("block rounded-md bg-accent motion-safe:animate-pulse", className)}
      {...props}
    />
  )
}

export { Skeleton }
