import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  EyeOff,
  Layers,
  Loader,
  RefreshCw,
  ThumbsUp,
  Users,
  XCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { requestService } from '@/services/requestService';
import { STATUS_CONFIG, formatDate, getCategoryLabel } from '@/utils/constants';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminDashboard() {
  const { data: stats, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => requestService.getAdminStats(),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        title="Unable to load administrator analytics"
        description={error?.message || 'Failed to fetch dashboard statistics.'}
        action={
          <Button onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        }
      />
    );
  }

  const sc = stats?.statusCounts || {};
  const vc = stats?.visibilityCounts || {};

  const statusChartData = Object.entries(STATUS_CONFIG).map(([key, cfg]) => ({
    name: cfg.label,
    count: sc[key] || 0,
    color: cfg.color,
  }));

  const categoryChartData = (stats?.categoryDistribution || []).map((c) => ({
    name: getCategoryLabel(c.category),
    count: c.count,
  }));

  const timeChartData = stats?.requestsOverTime || [];
  const recentSubmissions = stats?.recentSubmissions || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Administrator Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Real-time analytics and governance across all submitted feature requests
          </p>
        </div>
        <Button asChild>
          <Link to="/admin/requests">
            Manage All Requests
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Requests" value={stats.totalRequests} icon={Layers} />
        <StatCard title="Registered Users" value={stats.totalUsers} icon={Users} />
        <StatCard
          title="Pending"
          value={sc.PENDING || 0}
          icon={Clock}
          iconClassName="text-amber-500"
        />
        <StatCard
          title="Approved"
          value={sc.APPROVED || 0}
          icon={ThumbsUp}
          iconClassName="text-emerald-500"
        />
        <StatCard
          title="Rejected"
          value={sc.REJECTED || 0}
          icon={XCircle}
          iconClassName="text-red-500"
        />
        <StatCard
          title="In Progress"
          value={sc.IN_PROGRESS || 0}
          icon={Loader}
          iconClassName="text-violet-500"
        />
        <StatCard
          title="Completed"
          value={sc.COMPLETED || 0}
          icon={CheckCircle2}
          iconClassName="text-green-500"
        />
        <StatCard
          title="Hidden Requests"
          value={vc.HIDDEN || 0}
          icon={EyeOff}
          iconClassName="text-amber-500"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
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
                  {statusChartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Requests Over Time (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {timeChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No submission activity in the last 30 days.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeChartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <XAxis
                    dataKey="date"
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
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#6366F1"
                    fill="#6366F1"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Category Distribution & Recent Submissions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {categoryChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No category data available yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 20, bottom: 4 }}
                >
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#A1A1AA' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={100}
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
                  <Bar dataKey="count" fill="#6366F1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Submissions</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/admin/requests">
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {recentSubmissions.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No feature requests submitted yet.
              </p>
            ) : (
              recentSubmissions.map((req) => (
                <Link
                  key={req._id}
                  to={`/admin/requests/${req._id}`}
                  className="flex flex-col justify-between gap-2 py-3 transition-colors hover:bg-elevated/40 rounded-md px-2 -mx-2 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {req.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {req.createdBy?.name || 'User'} • {formatDate(req.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
