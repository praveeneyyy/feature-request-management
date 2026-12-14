import { Link, Navigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Logo } from '@/components/common/Logo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';

const PREVIEW_ROWS = [
  {
    id: 'FR-104',
    title: 'Keyboard-first command palette',
    category: 'User Interface',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
  },
  {
    id: 'FR-103',
    title: 'SAML 2.0 enterprise SSO support',
    category: 'Security',
    priority: 'HIGH',
    status: 'APPROVED',
  },
  {
    id: 'FR-102',
    title: 'Webhook notifications for status transitions',
    category: 'Integration',
    priority: 'MEDIUM',
    status: 'UNDER_REVIEW',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Submit & Deduplicate',
    description:
      'Submit structured feature requests. Global Unicode and whitespace normalization prevents duplicate entries automatically.',
  },
  {
    step: '02',
    title: 'Triage & Govern',
    description:
      'Administrators review requests, record remarks, manage visibility, and enforce controlled lifecycle transitions.',
  },
  {
    step: '03',
    title: 'Track to Delivery',
    description:
      'Every status change is captured in a timestamped history log so requesters always have clear visibility.',
  },
];

export default function Landing() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Minimal Navigation */}
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Logo to="/" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" size="sm" asChild>
              <Link to="/login">Sign in</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/register">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Manage feature requests. Build better products.
          </h1>
          <p className="mt-4 text-base text-muted-foreground">
            Submit, organize, and govern product feedback in one structured workspace with
            automatic duplicate prevention and full lifecycle tracking.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button size="lg" asChild>
              <Link to="/register">
                Create account
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/login">Sign in</Link>
            </Button>
          </div>
        </div>

        {/* Product Interface Preview */}
        <div className="mt-14 overflow-hidden rounded-lg border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="text-xs font-medium text-foreground">
              Request Queue
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">
              Sample Workspace View
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-elevated/60 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-medium">ID</th>
                  <th className="px-4 py-2.5 font-medium">Title</th>
                  <th className="px-4 py-2.5 font-medium">Category</th>
                  <th className="px-4 py-2.5 font-medium">Priority</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {PREVIEW_ROWS.map((row) => (
                  <tr key={row.id} className="h-12">
                    <td className="px-4 font-mono text-xs text-muted-foreground">
                      {row.id}
                    </td>
                    <td className="px-4 font-medium text-foreground">{row.title}</td>
                    <td className="px-4 text-xs text-muted-foreground">
                      {row.category}
                    </td>
                    <td className="px-4">
                      <PriorityBadge priority={row.priority} />
                    </td>
                    <td className="px-4">
                      <StatusBadge status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Workflow */}
        <section className="mt-16 border-t border-border pt-12">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            How it works
          </h2>
          <div className="mt-6 grid gap-8 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="space-y-2">
                <span className="font-mono text-xs text-muted-foreground">
                  {item.step}
                </span>
                <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-border py-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <span>FeatureFlow — Enterprise Feature Request Management</span>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-foreground">
              Sign in
            </Link>
            <Link to="/register" className="hover:text-foreground">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
