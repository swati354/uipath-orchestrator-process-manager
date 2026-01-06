import React, { useMemo } from 'react';
import { useUiPathProcesses } from '@/hooks/useUiPathProcesses';
import { ProcessStatusBadge } from './ProcessStatusBadge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Play, AlertCircle, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import type { ProcessGetResponse } from 'uipath-sdk';
interface ProcessTableProps {
  folderId?: number;
  searchQuery: string;
  statusFilter: string;
  onStartProcess: (process: ProcessGetResponse) => void;
}
export function ProcessTable({
  folderId,
  searchQuery,
  statusFilter,
  onStartProcess,
}: ProcessTableProps) {
  const { data: processes, isLoading, error, refetch } = useUiPathProcesses(folderId);
  // Filter and search processes
  const filteredProcesses = useMemo(() => {
    if (!processes) return [];
    let filtered = processes;
    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (process) =>
          process.name?.toLowerCase().includes(query) ||
          process.description?.toLowerCase().includes(query) ||
          process.key?.toLowerCase().includes(query)
      );
    }
    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((process) => {
        const status = process.isActive ? 'available' : 'stopped';
        return status === statusFilter;
      });
    }
    return filtered;
  }, [processes, searchQuery, statusFilter]);
  if (isLoading) {
    return (
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-9 w-24" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-8 w-16" />
              </div>
            ))}
          </div>
        </div>
      </Card>
    );
  }
  if (error) {
    return (
      <Card className="p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>Failed to load processes: {error.message}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="ml-4"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </Card>
    );
  }
  if (!filteredProcesses.length) {
    return (
      <Card className="p-12">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
            <Play className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-medium">No processes found</h3>
            <p className="text-muted-foreground">
              {searchQuery || statusFilter !== 'all'
                ? 'Try adjusting your search or filter criteria.'
                : 'Create processes in UiPath Orchestrator to see them here.'}
            </p>
          </div>
          {(searchQuery || statusFilter !== 'all') && (
            <Button
              variant="outline"
              onClick={() => {
                // This would be handled by parent component
                window.location.reload();
              }}
            >
              Clear filters
            </Button>
          )}
        </div>
      </Card>
    );
  }
  return (
    <Card>
      <div className="p-6 border-b">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Processes</h2>
            <p className="text-sm text-muted-foreground">
              {filteredProcesses.length} process{filteredProcesses.length !== 1 ? 'es' : ''} found
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[300px]">Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-[120px]">Version</TableHead>
              <TableHead className="w-[100px]">Status</TableHead>
              <TableHead className="w-[140px]">Last Modified</TableHead>
              <TableHead className="w-[100px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProcesses.map((process) => (
              <TableRow key={process.id} className="hover:bg-muted/50">
                <TableCell>
                  <div>
                    <div className="font-medium">{process.name}</div>
                    <div className="text-sm text-muted-foreground">{process.key}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="max-w-[300px] truncate" title={process.description}>
                    {process.description || 'No description'}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="font-mono text-sm">{process.processVersion || '1.0.0'}</span>
                </TableCell>
                <TableCell>
                  <ProcessStatusBadge status={process.isActive ? 'available' : 'stopped'} />
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">
                    {process.published 
                      ? format(new Date(process.published), 'MMM d, yyyy')
                      : 'Unknown'
                    }
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    onClick={() => onStartProcess(process)}
                    disabled={!process.isActive}
                    className="flex items-center gap-2"
                  >
                    <Play className="h-3 w-3" />
                    Start
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}