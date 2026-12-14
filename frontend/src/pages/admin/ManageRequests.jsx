import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RefreshCw,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import { requestService } from '@/services/requestService';
import { useDebounce } from '@/hooks/useDebounce';
import {
  ALLOWED_STATUS_TRANSITIONS,
  CATEGORIES,
  PRIORITIES,
  STATUS_CONFIG,
  formatDate,
  getCategoryLabel,
} from '@/utils/constants';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function ManageRequests() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [category, setCategory] = useState('');
  const [visibility, setVisibility] = useState('');
  const [page, setPage] = useState(1);

  const [statusModal, setStatusModal] = useState({
    open: false,
    request: null,
    nextStatus: '',
    remarks: '',
  });
  const [visibilityModal, setVisibilityModal] = useState({
    open: false,
    request: null,
    nextVisibility: '',
  });

  const debouncedSearch = useDebounce(search, 350);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      'admin-requests',
      { search: debouncedSearch, status, priority, category, visibility, page },
    ],
    queryFn: () =>
      requestService.getAdminRequests({
        search: debouncedSearch || undefined,
        status: status || undefined,
        priority: priority || undefined,
        category: category || undefined,
        visibility: visibility || undefined,
        page,
        limit: 10,
      }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, nextStatus, remarks }) =>
      requestService.updateStatus(id, {
        status: nextStatus,
        remarks: remarks || undefined,
      }),
    onSuccess: () => {
      toast.success('Status updated successfully');
      setStatusModal({ open: false, request: null, nextStatus: '', remarks: '' });
      queryClient.invalidateQueries({ queryKey: ['admin-requests'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
    onError: (err) => toast.error(err.message || 'Failed to update status'),
  });

  const visibilityMutation = useMutation({
    mutationFn: ({ id, nextVisibility }) =>
      requestService.updateVisibility(id, { visibility: nextVisibility }),
    onSuccess: () => {
      toast.success('Visibility updated successfully');
      setVisibilityModal({ open: false, request: null, nextVisibility: '' });
      queryClient.invalidateQueries({ queryKey: ['admin-requests'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
    onError: (err) => toast.error(err.message || 'Failed to update visibility'),
  });

  const requests = data?.requests || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };

  const resetFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setCategory('');
    setVisibility('');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Manage Requests</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review all user submissions, enforce lifecycle transitions, and control visibility
        </p>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-6">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title or description..."
              className="pl-9"
              aria-label="Search all requests"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground"
          >
            <option value="">All Statuses</option>
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <option key={key} value={key}>
                {cfg.label}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by priority"
            className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground"
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={visibility}
            onChange={(e) => {
              setVisibility(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by visibility"
            className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground"
          >
            <option value="">All Visibility</option>
            <option value="VISIBLE">Visible</option>
            <option value="HIDDEN">Hidden</option>
          </select>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
          <span>{pagination.total} total request(s)</span>
          {(search || status || priority || category || visibility) && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </Card>

      {/* Table */}
      {isLoading ? (
        <Card className="p-4 space-y-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </Card>
      ) : isError ? (
        <EmptyState
          title="Failed to load requests"
          description={error?.message}
          action={
            <Button onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          }
        />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No requests found"
          description="No feature requests match the current filters."
          action={
            (search || status || priority || category || visibility) && (
              <Button variant="outline" onClick={resetFilters}>
                Reset Filters
              </Button>
            )
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-elevated/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Request</th>
                  <th className="px-4 py-3 font-medium">Submitter</th>
                  <th className="px-4 py-3 font-medium">Priority</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Visibility</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {requests.map((req) => {
                  const allowedNext = ALLOWED_STATUS_TRANSITIONS[req.status] || [];
                  const nextVis = req.visibility === 'VISIBLE' ? 'HIDDEN' : 'VISIBLE';

                  return (
                    <tr
                      key={req._id}
                      className="transition-colors hover:bg-elevated/30"
                    >
                      <td className="max-w-xs px-4 py-3.5">
                        <Link
                          to={`/admin/requests/${req._id}`}
                          className="line-clamp-1 font-medium text-foreground hover:text-primary hover:underline"
                        >
                          {req.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {getCategoryLabel(req.category)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-sm font-medium text-foreground">
                          {req.createdBy?.name || 'User'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {req.createdBy?.email || ''}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <PriorityBadge priority={req.priority} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant="outline"
                          className={
                            req.visibility === 'HIDDEN'
                              ? 'border-amber-500/30 text-amber-500'
                              : ''
                          }
                        >
                          {req.visibility}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">
                        {formatDate(req.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          {allowedNext.length > 0 && (
                            <select
                              aria-label={`Change status for ${req.title}`}
                              value=""
                              onChange={(e) => {
                                if (!e.target.value) return;
                                setStatusModal({
                                  open: true,
                                  request: req,
                                  nextStatus: e.target.value,
                                  remarks: '',
                                });
                              }}
                              className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
                            >
                              <option value="">Update status...</option>
                              {allowedNext.map((s) => (
                                <option key={s} value={s}>
                                  → {STATUS_CONFIG[s]?.label || s}
                                </option>
                              ))}
                            </select>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            title={
                              req.visibility === 'VISIBLE'
                                ? 'Hide request'
                                : 'Make visible'
                            }
                            aria-label="Toggle visibility"
                            onClick={() =>
                              setVisibilityModal({
                                open: true,
                                request: req,
                                nextVisibility: nextVis,
                              })
                            }
                          >
                            {req.visibility === 'VISIBLE' ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <Button variant="ghost" size="sm" asChild>
                            <Link to={`/admin/requests/${req._id}`}>Details</Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border px-4 py-3">
              <span className="text-xs text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Status Confirmation Dialog */}
      <Dialog
        open={statusModal.open}
        onOpenChange={(open) =>
          !open && setStatusModal({ open: false, request: null, nextStatus: '', remarks: '' })
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Status Transition</DialogTitle>
            <DialogDescription>
              Update <strong>{statusModal.request?.title}</strong> to{' '}
              <strong>{STATUS_CONFIG[statusModal.nextStatus]?.label}</strong>?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="modal-remarks">Remarks (optional)</Label>
            <Textarea
              id="modal-remarks"
              rows={3}
              value={statusModal.remarks}
              onChange={(e) =>
                setStatusModal((prev) => ({ ...prev, remarks: e.target.value }))
              }
              placeholder="Provide feedback or release notes..."
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setStatusModal({ open: false, request: null, nextStatus: '', remarks: '' })
              }
            >
              Cancel
            </Button>
            <Button
              variant={statusModal.nextStatus === 'REJECTED' ? 'destructive' : 'default'}
              disabled={statusMutation.isPending}
              onClick={() =>
                statusMutation.mutate({
                  id: statusModal.request._id,
                  nextStatus: statusModal.nextStatus,
                  remarks: statusModal.remarks,
                })
              }
            >
              Confirm Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Visibility Confirmation Dialog */}
      <Dialog
        open={visibilityModal.open}
        onOpenChange={(open) =>
          !open && setVisibilityModal({ open: false, request: null, nextVisibility: '' })
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Visibility Change</DialogTitle>
            <DialogDescription>
              Change visibility of <strong>{visibilityModal.request?.title}</strong> to{' '}
              <strong>{visibilityModal.nextVisibility}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setVisibilityModal({ open: false, request: null, nextVisibility: '' })
              }
            >
              Cancel
            </Button>
            <Button
              disabled={visibilityMutation.isPending}
              onClick={() =>
                visibilityMutation.mutate({
                  id: visibilityModal.request._id,
                  nextVisibility: visibilityModal.nextVisibility,
                })
              }
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
