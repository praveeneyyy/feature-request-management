import { Badge } from '@/components/ui/badge';
import { STATUS_CONFIG } from '@/utils/constants';
import { cn } from '@/utils/cn';

export function StatusBadge({ status, className }) {
  const config = STATUS_CONFIG[status] || {
    label: status,
    badgeClass: 'bg-elevated text-muted-foreground border-border',
    dotClass: 'bg-muted-foreground',
  };

  return (
    <Badge className={cn(config.badgeClass, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dotClass)} />
      {config.label}
    </Badge>
  );
}
