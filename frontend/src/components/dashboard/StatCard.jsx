import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/utils/cn';

export function StatCard({ title, value, icon: Icon, subtitle, iconClassName }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {title}
          </p>
          {Icon && (
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-md bg-elevated text-muted-foreground',
                iconClassName
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
          )}
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <p className="text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          {subtitle && (
            <span className="text-xs text-muted-foreground">{subtitle}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
