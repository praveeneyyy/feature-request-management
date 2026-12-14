import { Badge } from '@/components/ui/badge';
import { PRIORITY_CONFIG } from '@/utils/constants';
import { cn } from '@/utils/cn';

export function PriorityBadge({ priority, className }) {
  const config = PRIORITY_CONFIG[priority] || {
    label: priority,
    badgeClass: 'bg-elevated text-muted-foreground border-border',
  };

  return (
    <Badge className={cn(config.badgeClass, className)}>
      {config.label}
    </Badge>
  );
}
