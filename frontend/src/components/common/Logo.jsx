import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

export function Logo({ to = '/', className, compact = false }) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex items-center gap-2 font-semibold tracking-tight text-foreground focus-visible:outline-none',
        className
      )}
    >
      <span className="flex h-6 w-6 items-center justify-center rounded bg-primary font-mono text-[11px] font-semibold text-primary-foreground">
        FF
      </span>
      {!compact && (
        <span className="text-[15px] font-semibold tracking-tight">
          FeatureFlow
        </span>
      )}
    </Link>
  );
}
