import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  Clock,
  Layers,
  PlusCircle,
  RefreshCw,
  ThumbsUp,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useAuth } from '@/context/AuthContext';
import { requestService } from '@/services/requestService';
import { STATUS_CONFIG, formatDate, getCategoryLabel } from '@/utils/constants';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function UserDashboard() {
  const { user } = useAuth();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['my-requests-dashboard'],
    queryFn: () => requestService.getMyRequests({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        title="Unable to load dashboard"
        description={error?.message || 'Failed to fetch your feature requests.'}
        action={
          <Button onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        }
      />
    );
  }

  const summary = data?.summary || {
    total: 0,
    PENDING: 0,
    UNDER_REVIEW: 0,
    APPROVED: 0,
    REJECTED: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
  };
  const recentRequests = data?.requests || [];

  const chartData = Object.entries(STATUS_CONFIG).map(([key, cfg]) => ({
    name: cfg.label,
    count: summary[key] || 0,
    color: cfg.color,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your submitted feature requests and product feedback progress
          </p>
        </div>
        <Button asChild>
          <Link to="/requests/new">
            <PlusCircle className="h-4 w-4" />
            Submit Feature Request
          </Link>
        </Button>
      </div>

      {/* KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total Requests" value={summary.total} icon={Layers} />
        <StatCard
          title="Pending"
          value={summary.PENDING}
          icon={Clock}
          iconClassName="text-amber-500"
        />
        <StatCard
          title="Approved"
          value={summary.APPROVED}
          icon={ThumbsUp}
          iconClassName="text-emerald-500"
        />
        <StatCard
          title="Rejected"
          value={summary.REJECTED}
          icon={XCircle}
          iconClassName="text-red-500"
        />
        <StatCard
          title="Completed"
          value={summary.COMPLETED}
          icon={CheckCircle2}
          iconClassName="text-green-500"
        />
      </div>

      {summary.total === 0 ? (
        <EmptyState
          title="No feature requests yet"
          description="Share your first idea to help shape the product roadmap."
          action={
            <Button asChild>
              <Link to="/requests/new">
                <PlusCircle className="h-4 w-4" />
                Submit Your First Request
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Status Distribution Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Status Distribution</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#A1A1AA' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#A1A1AA' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181B',
                      borderColor: '#27272A',
                      borderRadius: '8px',
                      color: '#FAFAFA',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent Feature Requests */}
          <Card className="lg:col-span-3">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Submissions</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/requests">
                  View all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {recentRequests.map((req) => (
                <Link
                  key={req._id}
                  to={`/requests/${req._id}`}
                  className="flex flex-col justify-between gap-2 py-3 transition-colors hover:bg-elevated/40 rounded-md px-2 -mx-2 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {req.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {getCategoryLabel(req.category)} • {formatDate(req.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <PriorityBadge priority={req.priority} />
                    <StatusBadge status={req.status} />
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
