import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  GitPullRequest,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Logo } from '@/components/common/Logo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';

const PREVIEW_ITEMS = [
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
    title: 'Webhook notifications for status updates',
    category: 'Integration',
    priority: 'MEDIUM',
    status: 'UNDER_REVIEW',
  },
];

const WORKFLOW_STEPS = [
  {
    icon: Sparkles,
    title: '1. Submit & Deduplicate',
    description:
      'Users submit structured feature requests. Global Unicode and whitespace normalization prevents duplicate entries automatically.',
  },
  {
    icon: Layers,
    title: '2. Triage & Prioritize',
    description:
      'Administrators review incoming requests, assign remarks, control visibility, and transition items through a governed lifecycle.',
  },
  {
    icon: CheckCircle2,
    title: '3. Track to Delivery',
    description:
      'Every status transition is recorded in an immutable audit timeline so requesters always know what is shipping next.',
  },
];

export default function Landing() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo to="/" />
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Button variant="ghost" asChild>
              <Link to="/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link to="/register">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6 lg:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            <span>Enterprise Feature Request Governance</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Great products start with better feedback.
          </h1>
          <p className="mt-5 text-base text-muted-foreground sm:text-lg">
            Submit, organize and manage feature requests through one intelligent,
            streamlined workspace.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link to="/register">
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/login">Sign in to Workspace</Link>
            </Button>
          </div>
        </motion.div>

        {/* Dashboard Preview Built from Interface Components */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mt-14 rounded-xl border border-border bg-surface p-4 shadow-2xl sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <GitPullRequest className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold">FeatureFlow Queue Preview</span>
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              Real-time Status Lifecycle
            </span>
          </div>
          <div className="divide-y divide-border">
            {PREVIEW_ITEMS.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-muted-foreground">
                    {item.id}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <PriorityBadge priority={item.priority} />
                  <StatusBadge status={item.status} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Workflow Explanation */}
      <section className="border-t border-border bg-surface/40 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-semibold tracking-tight">
              Structured from submission to release
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Built with role-based access control, global duplicate prevention, and full auditability.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.title}
                className="rounded-lg border border-border bg-surface p-6"
              >
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <step.icon className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} FeatureFlow. Enterprise Feature Request Management.</p>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-foreground">
              Login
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
