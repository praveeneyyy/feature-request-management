import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Eye,
  EyeOff,
  MessageSquare,
  RefreshCw,
  Tag,
  User as UserIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { requestService } from '@/services/requestService';
import {
  ALLOWED_STATUS_TRANSITIONS,
  STATUS_CONFIG,
  formatDateTime,
  getCategoryLabel,
} from '@/utils/constants';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

export default function RequestDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isAdmin = user?.role === 'ADMIN';

  const [statusDialog, setStatusDialog] = useState({ open: false, nextStatus: '', remarks: '' });
  const [visibilityDialog, setVisibilityDialog] = useState(false);
  const [remarksDialog, setRemarksDialog] = useState({ open: false, remarks: '' });

  const { data: request, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['request-details', id, isAdmin],
    queryFn: () =>
      isAdmin ? requestService.getAdminRequestById(id) : requestService.getRequestById(id),
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['request-details', id] });
    queryClient.invalidateQueries({ queryKey: ['admin-requests'] });
    queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    queryClient.invalidateQueries({ queryKey: ['my-requests'] });
  };

  const statusMutation = useMutation({
    mutationFn: ({ status, remarks }) =>
      requestService.updateStatus(id, { status, remarks: remarks || undefined }),
    onSuccess: () => {
      toast.success('Request status updated');
      setStatusDialog({ open: false, nextStatus: '', remarks: '' });
      invalidateAll();
    },
    onError: (err) => toast.error(err.message || 'Failed to update status'),
  });

  const visibilityMutation = useMutation({
    mutationFn: (visibility) => requestService.updateVisibility(id, { visibility }),
    onSuccess: () => {
      toast.success('Request visibility updated');
      setVisibilityDialog(false);
      invalidateAll();
    },
    onError: (err) => toast.error(err.message || 'Failed to update visibility'),
  });

  const remarksMutation = useMutation({
    mutationFn: (remarks) => requestService.updateRemarks(id, { remarks }),
    onSuccess: () => {
      toast.success('Administrator remarks saved');
      setRemarksDialog({ open: false, remarks: '' });
      invalidateAll();
    },
    onError: (err) => toast.error(err.message || 'Failed to save remarks'),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        title={error?.status === 403 ? 'Access Forbidden' : 'Unable to load request'}
        description={error?.message || 'Could not retrieve feature request details.'}
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate(-1)}>
              Go Back
            </Button>
            {error?.status !== 403 && error?.status !== 404 && (
              <Button onClick={() => refetch()}>
                <RefreshCw className="h-4 w-4" />
                Retry
              </Button>
            )}
          </div>
        }
      />
    );
  }

  const allowedNext = ALLOWED_STATUS_TRANSITIONS[request.status] || [];
  const nextVisibility = request.visibility === 'VISIBLE' ? 'HIDDEN' : 'VISIBLE';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <span className="font-mono text-xs text-muted-foreground">
          ID: {request._id}
        </span>
      </div>

      {/* Main Details Card */}
      <Card>
        <CardHeader className="space-y-3 border-b border-border">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={request.status} />
              <PriorityBadge priority={request.priority} />
              <Badge variant="secondary">
                <Tag className="h-3 w-3" />
                {getCategoryLabel(request.category)}
              </Badge>
              {isAdmin && (
                <Badge
                  variant="outline"
                  className={
                    request.visibility === 'HIDDEN'
                      ? 'border-amber-500/30 text-amber-500'
                      : ''
                  }
                >
                  {request.visibility === 'HIDDEN' ? (
                    <EyeOff className="h-3 w-3" />
                  ) : (
                    <Eye className="h-3 w-3" />
                  )}
                  {request.visibility}
                </Badge>
              )}
            </div>
          </div>
          <CardTitle className="text-xl leading-snug">{request.title}</CardTitle>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Description
            </h4>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
              {request.description}
            </p>
          </div>

          <div className="grid gap-4 rounded-lg border border-border bg-elevated/40 p-4 text-xs sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <UserIcon className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-muted-foreground">Submitted By</p>
                <p className="font-medium text-foreground">
                  {request.createdBy?.name || 'User'}
                </p>
                {isAdmin && request.createdBy?.email && (
                  <p className="text-[11px] text-muted-foreground">
                    {request.createdBy.email}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-muted-foreground">Created</p>
                <p className="font-mono font-medium text-foreground">
                  {formatDateTime(request.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-muted-foreground">Last Updated</p>
                <p className="font-mono font-medium text-foreground">
                  {formatDateTime(request.updatedAt)}
                </p>
              </div>
            </div>
          </div>

          {/* Admin Remarks */}
          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <MessageSquare className="h-3.5 w-3.5" />
                Administrator Remarks
              </div>
              {isAdmin && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setRemarksDialog({ open: true, remarks: request.adminRemarks || '' })
                  }
                >
                  Edit Remarks
                </Button>
              )}
            </div>
            <p className="mt-2 text-sm text-foreground">
              {request.adminRemarks ? (
                request.adminRemarks
              ) : (
                <span className="italic text-muted-foreground">
                  No administrator remarks yet.
                </span>
              )}
            </p>
          </div>

          {/* Admin Controls */}
          {isAdmin && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <div className="flex flex-wrap items-center gap-2">
                {allowedNext.map((nextStatus) => (
                  <Button
                    key={nextStatus}
                    size="sm"
                    variant={nextStatus === 'REJECTED' ? 'destructive' : 'default'}
                    onClick={() =>
                      setStatusDialog({ open: true, nextStatus, remarks: '' })
                    }
                  >
                    Move to {STATUS_CONFIG[nextStatus]?.label || nextStatus}
                  </Button>
                ))}
                {allowedNext.length === 0 && (
                  <span className="text-xs text-muted-foreground">
                    Terminal status reached ({STATUS_CONFIG[request.status]?.label}).
                  </span>
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setVisibilityDialog(true)}
              >
                {request.visibility === 'VISIBLE' ? (
                  <>
                    <EyeOff className="h-4 w-4" />
                    Hide Request
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" />
                    Make Visible
                  </>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Status History Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Status History Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="relative space-y-5 border-l border-border pl-6">
            {(request.statusHistory || []).map((entry, idx) => (
              <li key={idx} className="relative">
                <span className="absolute -left-[29px] top-1 h-2.5 w-2.5 rounded-full border-2 border-surface bg-primary" />
                <div className="flex flex-wrap items-center gap-2">
                  {entry.fromStatus ? (
                    <>
                      <StatusBadge status={entry.fromStatus} />
                      <span className="text-xs text-muted-foreground">→</span>
                    </>
                  ) : null}
                  <StatusBadge status={entry.toStatus} />
                  <span className="font-mono text-xs text-muted-foreground">
                    {formatDateTime(entry.changedAt)}
                  </span>
                </div>
                {entry.remarks && (
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {entry.remarks}
                  </p>
                )}
                {entry.changedBy?.name && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    By {entry.changedBy.name} ({entry.changedBy.role})
                  </p>
                )}
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {/* Status Transition Confirmation Dialog */}
      <Dialog
        open={statusDialog.open}
        onOpenChange={(open) => !open && setStatusDialog({ open: false, nextStatus: '', remarks: '' })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Status Transition</DialogTitle>
            <DialogDescription>
              Transition this request to{' '}
              <strong>{STATUS_CONFIG[statusDialog.nextStatus]?.label}</strong>?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="transition-remarks">Remarks (optional)</Label>
            <Textarea
              id="transition-remarks"
              rows={3}
              value={statusDialog.remarks}
              onChange={(e) =>
                setStatusDialog((prev) => ({ ...prev, remarks: e.target.value }))
              }
              placeholder="Add context for this decision..."
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setStatusDialog({ open: false, nextStatus: '', remarks: '' })}
            >
              Cancel
            </Button>
            <Button
              variant={statusDialog.nextStatus === 'REJECTED' ? 'destructive' : 'default'}
              disabled={statusMutation.isPending}
              onClick={() =>
                statusMutation.mutate({
                  status: statusDialog.nextStatus,
                  remarks: statusDialog.remarks,
                })
              }
            >
              Confirm Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Visibility Confirmation Dialog */}
      <Dialog open={visibilityDialog} onOpenChange={setVisibilityDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Visibility Change</DialogTitle>
            <DialogDescription>
              Are you sure you want to change visibility to{' '}
              <strong>{nextVisibility}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVisibilityDialog(false)}>
              Cancel
            </Button>
            <Button
              disabled={visibilityMutation.isPending}
              onClick={() => visibilityMutation.mutate(nextVisibility)}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remarks Dialog */}
      <Dialog
        open={remarksDialog.open}
        onOpenChange={(open) => !open && setRemarksDialog({ open: false, remarks: '' })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Administrator Remarks</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="admin-remarks-input">Remarks</Label>
            <Textarea
              id="admin-remarks-input"
              rows={4}
              value={remarksDialog.remarks}
              onChange={(e) =>
                setRemarksDialog((prev) => ({ ...prev, remarks: e.target.value }))
              }
              placeholder="Enter administrator remarks..."
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRemarksDialog({ open: false, remarks: '' })}
            >
              Cancel
            </Button>
            <Button
              disabled={remarksMutation.isPending}
              onClick={() => remarksMutation.mutate(remarksDialog.remarks)}
            >
              Save Remarks
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
