interface BadgeProps {
  children: React.ReactNode
  variant?: "default" | "primary" | "secondary" | "outline" | "ghost"
  size?: "sm" | "md"
  color?: string // classe Tailwind customizada (ex: "text-purple-500 border-purple-500/20")
}

export function Badge({ children, variant = "default", size = "sm", color }: BadgeProps) {
  const variants = {
    default: "bg-muted text-muted-foreground hover:bg-muted/80",
    primary: "bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15",
    secondary: "bg-accent/10 text-accent border border-accent/20 hover:bg-accent/15",
    outline: "bg-transparent text-foreground border border-border hover:border-primary hover:text-primary",
    ghost: "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
  }

  const sizes = {
    sm: "text-xs px-2.5 py-1 rounded-full",
    md: "text-sm px-3 py-1.5 rounded-full"
  }

  // Se color for fornecida, usa ela como base e adiciona hover
  const baseStyle = color
    ? `${color} hover:opacity-80`
    : variants[variant]

  return (
    <span className={`inline-flex items-center font-medium transition-colors duration-200 ${baseStyle} ${sizes[size]}`}>
      {children}
    </span>
  )
}
