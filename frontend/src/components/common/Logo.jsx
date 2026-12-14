import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

export function Logo({ to = '/', className, compact = false }) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex items-center gap-2.5 font-semibold tracking-tight text-foreground focus-visible:outline-none',
        className
      )}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white shadow-sm">
        <Sparkles className="h-4 w-4" />
      </span>
      {!compact && (
        <span className="text-base font-semibold tracking-tight">
          Feature<span className="text-primary">Flow</span>
        </span>
      )}
    </Link>
  );
}
