import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Loader2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { createRequestSchema } from '@/schemas/requestSchemas';
import { requestService } from '@/services/requestService';
import { CATEGORIES, PRIORITIES } from '@/utils/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function CreateRequest() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'GENERAL',
      priority: 'MEDIUM',
    },
  });

  const titleValue = watch('title') || '';
  const descriptionValue = watch('description') || '';

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await requestService.createRequest(values);
      await queryClient.invalidateQueries({ queryKey: ['my-requests'] });
      await queryClient.invalidateQueries({ queryKey: ['my-requests-dashboard'] });
      toast.success('Feature request submitted successfully');
      navigate('/requests');
    } catch (err) {
      const msg =
        err.code === 'DUPLICATE_TITLE'
          ? 'A feature request with this title already exists. Please choose a distinct title.'
          : err.message || 'Failed to submit feature request.';
      setServerError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Submit Feature Request
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Describe the capability you need. Titles are checked globally to prevent duplicates.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Request Details</CardTitle>
          <CardDescription>
            Provide a clear, specific title and detailed use case
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-md border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-500"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="title">Feature Title</Label>
                <span className="font-mono text-xs text-muted-foreground">
                  {titleValue.length}/150
                </span>
              </div>
              <Input
                id="title"
                placeholder="e.g., Keyboard shortcuts for quick navigation"
                maxLength={150}
                {...register('title')}
              />
              {errors.title && (
                <p className="text-xs text-red-500">{errors.title.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  className="flex h-9 w-full rounded-md border border-border bg-background px-3 py-1 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  {...register('category')}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="priority">Priority</Label>
                <select
                  id="priority"
                  className="flex h-9 w-full rounded-md border border-border bg-background px-3 py-1 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  {...register('priority')}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="description">Detailed Description</Label>
                <span className="font-mono text-xs text-muted-foreground">
                  {descriptionValue.length}/2000
                </span>
              </div>
              <Textarea
                id="description"
                rows={6}
                maxLength={2000}
                placeholder="Explain the problem this solves, expected behavior, and workflow impact..."
                {...register('description')}
              />
              {errors.description && (
                <p className="text-xs text-red-500">{errors.description.message}</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(-1)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Request
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
