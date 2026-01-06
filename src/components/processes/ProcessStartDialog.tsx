import React, { useState } from 'react';
import { useStartProcess } from '@/hooks/useUiPathProcesses';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Play, AlertCircle } from 'lucide-react';
import { ProcessStatusBadge } from './ProcessStatusBadge';
import type { ProcessGetResponse } from 'uipath-sdk';
interface ProcessStartDialogProps {
  process: ProcessGetResponse;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folderId?: number;
}
export function ProcessStartDialog({
  process,
  open,
  onOpenChange,
  folderId,
}: ProcessStartDialogProps) {
  const [parameters, setParameters] = useState<Record<string, string>>({});
  const { mutate: startProcess, isPending, error } = useStartProcess();
  const handleStart = async () => {
    if (!process.key || !folderId) {
      console.error('Missing process key or folder ID');
      return;
    }
    try {
      await startProcess({
        processKey: process.key,
        folderId: folderId,
      });
      onOpenChange(false);
      setParameters({});
    } catch (error) {
      console.error('Failed to start process:', error);
    }
  };
  const handleParameterChange = (key: string, value: string) => {
    setParameters(prev => ({
      ...prev,
      [key]: value,
    }));
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Play className="h-5 w-5" />
            Start Process
          </DialogTitle>
          <DialogDescription>
            Configure and start the selected automation process.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          {/* Process Information */}
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">{process.name}</h3>
                <ProcessStatusBadge status={process.isActive ? 'available' : 'stopped'} />
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Process Key:</span>
                  <span className="font-mono">{process.key}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Version:</span>
                  <span className="font-mono">{process.processVersion || '1.0.0'}</span>
                </div>
              </div>
              {process.description && (
                <p className="text-sm text-muted-foreground">
                  {process.description}
                </p>
              )}
            </div>
          </div>
          {/* Parameters Section */}
          <div className="space-y-4">
            <h4 className="font-medium">Process Parameters</h4>
            {/* In a real implementation, you would fetch the process parameters from UiPath */}
            {/* For now, we'll show a generic parameter input */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="input-data">Input Data (Optional)</Label>
                <Textarea
                  id="input-data"
                  placeholder="Enter any input data for the process..."
                  value={parameters.inputData || ''}
                  onChange={(e) => handleParameterChange('inputData', e.target.value)}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority (Optional)</Label>
                <Input
                  id="priority"
                  placeholder="Normal"
                  value={parameters.priority || ''}
                  onChange={(e) => handleParameterChange('priority', e.target.value)}
                />
              </div>
            </div>
          </div>
          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Failed to start process: {error.message}
              </AlertDescription>
            </Alert>
          )}
          {/* Warning for missing folder */}
          {!folderId && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please select a folder to start this process.
              </AlertDescription>
            </Alert>
          )}
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleStart}
            disabled={isPending || !process.isActive || !folderId}
            className="flex items-center gap-2"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Starting...
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Start Process
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}