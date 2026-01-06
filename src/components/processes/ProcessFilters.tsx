import React from 'react';
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
interface ProcessFiltersProps {
  selectedFolderId?: number;
  onFolderChange: (folderId: number | undefined) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
}
export function ProcessFilters({
  selectedFolderId,
  onFolderChange,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}: ProcessFiltersProps) {
  return (
    <Card className="p-4">
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search Input */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search processes by name or description..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
        {/* Folder Filter */}
        <Select
          value={selectedFolderId?.toString() || 'all'}
          onValueChange={(value) => onFolderChange(value === 'all' ? undefined : parseInt(value))}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="All Folders" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Folders</SelectItem>
            {/* In a real implementation, you would fetch folders from UiPath */}
            <SelectItem value="1">Default</SelectItem>
            <SelectItem value="2">Production</SelectItem>
            <SelectItem value="3">Development</SelectItem>
          </SelectContent>
        </Select>
        {/* Status Filter */}
        <div className="flex gap-2">
          <Button
            variant={statusFilter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onStatusFilterChange('all')}
            className="flex items-center gap-2"
          >
            <Filter className="h-4 w-4" />
            All
          </Button>
          <Button
            variant={statusFilter === 'available' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onStatusFilterChange('available')}
          >
            Available
          </Button>
          <Button
            variant={statusFilter === 'running' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onStatusFilterChange('running')}
          >
            Running
          </Button>
        </div>
      </div>
    </Card>
  );
}