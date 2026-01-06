import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
interface ProcessStatusBadgeProps {
  status: string;
  className?: string;
}
export function ProcessStatusBadge({ status, className }: ProcessStatusBadgeProps) {
  const getStatusConfig = (status: string) => {
    const normalizedStatus = status?.toLowerCase() || 'unknown';
    switch (normalizedStatus) {
      case 'available':
      case 'published':
      case 'active':
        return {
          label: 'Available',
          className: 'bg-green-100 text-green-800 hover:bg-green-100',
        };
      case 'running':
      case 'busy':
      case 'inprogress':
        return {
          label: 'Running',
          className: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
        };
      case 'failed':
      case 'error':
      case 'faulted':
        return {
          label: 'Failed',
          className: 'bg-red-100 text-red-800 hover:bg-red-100',
        };
      case 'stopped':
      case 'disabled':
        return {
          label: 'Stopped',
          className: 'bg-gray-100 text-gray-800 hover:bg-gray-100',
        };
      default:
        return {
          label: status || 'Unknown',
          className: 'bg-gray-100 text-gray-800 hover:bg-gray-100',
        };
    }
  };
  const config = getStatusConfig(status);
  return (
    <Badge
      variant="secondary"
      className={cn(config.className, className)}
    >
      {config.label}
    </Badge>
  );
}