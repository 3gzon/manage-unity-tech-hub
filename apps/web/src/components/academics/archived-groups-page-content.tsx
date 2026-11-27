'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, RotateCcw, Search } from 'lucide-react';
import type { ArchivedGroupListItem, ArchivedGroupListQuery } from '@unity/types';
import { fetchArchivedGroups, restoreGroup } from '@/lib/academics-api';
import { useAuth } from '@/lib/auth/auth-context';
import { hasPermission } from '@/lib/auth/authorization';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/dashboard/dashboard-states';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

function formatMonthLabel(month: string) {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return month;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, 1);
  return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

function formatDate(value: string | null) {
  if (!value) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  return `${match[3]}.${match[2]}.${match[1]}`;
}

export function ArchivedGroupsPageContent() {
  const { user } = useAuth();
  const canRestore = hasPermission(user, 'groups.manage');

  const [groups, setGroups] = useState<ArchivedGroupListItem[]>([]);
  const [months, setMonths] = useState<string[]>([]);
  const [meta, setMeta] = useState({ page: 1, pageSize: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState<ArchivedGroupListQuery>({ page: 1, pageSize: 20 });
  const [searchInput, setSearchInput] = useState('');
  const [restoreTarget, setRestoreTarget] = useState<ArchivedGroupListItem | null>(null);
  const [restoring, setRestoring] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchArchivedGroups(query);
      setGroups(response.data);
      setMeta(response.meta);
      setMonths(response.months);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load archived groups');
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleRestore() {
    if (!restoreTarget) return;
    setRestoring(true);
    try {
      await restoreGroup(restoreTarget.id);
      setRestoreTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to restore group');
    } finally {
      setRestoring(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <Link href="/groups" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to groups
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Archived groups</h1>
          <p className="text-sm text-muted-foreground">Removed groups, grouped by the month they were archived.</p>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border p-4 md:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search groups or courses..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setQuery((prev) => ({ ...prev, page: 1, search: searchInput || undefined }));
              }
            }}
          />
        </div>
        <Select
          value={query.month ?? ''}
          onChange={(e) =>
            setQuery((prev) => ({ ...prev, page: 1, month: e.target.value || undefined }))
          }
        >
          <option value="">All months</option>
          {months.map((month) => (
            <option key={month} value={month}>
              {formatMonthLabel(month)}
            </option>
          ))}
        </Select>
        <Button
          variant="outline"
          onClick={() => setQuery((prev) => ({ ...prev, page: 1, search: searchInput || undefined }))}
        >
          Apply filters
        </Button>
      </div>

      {loading ? (
        <Skeleton className="h-40 w-full" />
      ) : error && !groups.length ? (
        <ErrorState title="Unable to load archived groups" description={error} onRetry={() => void load()} />
      ) : groups.length === 0 ? (
        <EmptyState title="No archived groups" description="Groups you archive will show up here." />
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="min-w-full text-sm">
            <thead className="border-b bg-muted/40 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Group</th>
                <th className="px-4 py-3 font-medium">Course</th>
                <th className="px-4 py-3 font-medium">Instructor</th>
                <th className="px-4 py-3 font-medium">Start</th>
                <th className="px-4 py-3 font-medium">End</th>
                <th className="px-4 py-3 font-medium">Archived</th>
                {canRestore ? <th className="px-4 py-3 font-medium">Actions</th> : null}
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <tr key={group.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{group.name}</td>
                  <td className="px-4 py-3">{group.courseName}</td>
                  <td className="px-4 py-3">{group.instructorName ?? '—'}</td>
                  <td className="px-4 py-3">{formatDate(group.startDate)}</td>
                  <td className="px-4 py-3">{formatDate(group.endDate)}</td>
                  <td className="px-4 py-3">{formatDate(group.archivedAt.slice(0, 10))}</td>
                  {canRestore ? (
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="sm" onClick={() => setRestoreTarget(group)}>
                        <RotateCcw className="h-3.5 w-3.5" />
                        Restore
                      </Button>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Page {meta.page} of {meta.totalPages} · {meta.total} archived
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={meta.page <= 1}
            onClick={() => setQuery((prev) => ({ ...prev, page: (prev.page ?? 1) - 1 }))}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={meta.page >= meta.totalPages}
            onClick={() => setQuery((prev) => ({ ...prev, page: (prev.page ?? 1) + 1 }))}
          >
            Next
          </Button>
        </div>
      </div>

      <Dialog open={Boolean(restoreTarget)} onOpenChange={() => setRestoreTarget(null)}>
        <DialogHeader>
          <DialogTitle>Restore group</DialogTitle>
          <DialogDescription>
            Restore &ldquo;{restoreTarget?.name}&rdquo;? It will be moved back to active groups with status Planned.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setRestoreTarget(null)} disabled={restoring}>
            Cancel
          </Button>
          <Button onClick={() => void handleRestore()} disabled={restoring}>
            {restoring ? 'Restoring…' : 'Confirm restore'}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
