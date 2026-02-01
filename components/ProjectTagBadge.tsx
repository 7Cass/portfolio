import { Badge } from "./Badge"

interface ProjectTagBadgeProps {
  tags: string[]
  categoryColors: { bg: string; text: string; border: string }
}

export function ProjectTagBadge({ tags, categoryColors }: ProjectTagBadgeProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <Badge key={tag} variant="outline">{tag}</Badge>
      ))}
    </div>
  )
}
