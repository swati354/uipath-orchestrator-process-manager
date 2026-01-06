import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { initializeUiPathSDK } from '@/lib/uipath';
import { DashboardHeader } from '@/components/layout/DashboardHeader';
import { ProcessTable } from '@/components/processes/ProcessTable';
import { ProcessFilters } from '@/components/processes/ProcessFilters';
import { ProcessStartDialog } from '@/components/processes/ProcessStartDialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle } from 'lucide-react';
import { Toaster } from '@/components/ui/sonner';
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      refetchOnWindowFocus: false,
    },
  },
});
function DashboardContent() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [selectedFolderId, setSelectedFolderId] = useState<number | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [startDialogProcess, setStartDialogProcess] = useState<any>(null);
  useEffect(() => {
    const initSDK = async () => {
      try {
        console.log('🚀 Initializing UiPath SDK...');
        await initializeUiPathSDK();
        console.log('✅ UiPath SDK initialized successfully');
        setIsInitialized(true);
        setInitError(null);
      } catch (error) {
        console.error('❌ Failed to initialize UiPath SDK:', error);
        setInitError(error instanceof Error ? error.message : 'Failed to initialize UiPath SDK');
        setIsInitialized(false);
      }
    };
    initSDK();
  }, []);
  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8 md:py-10 lg:py-12">
            <DashboardHeader />
            <div className="mt-8 flex flex-col items-center justify-center py-16">
              {initError ? (
                <Alert variant="destructive" className="max-w-md">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    {initError}
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="flex flex-col items-center space-y-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="text-muted-foreground">Connecting to UiPath Orchestrator...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <DashboardHeader />
          <div className="mt-8 space-y-6">
            <ProcessFilters
              selectedFolderId={selectedFolderId}
              onFolderChange={setSelectedFolderId}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
            />
            <ProcessTable
              folderId={selectedFolderId}
              searchQuery={searchQuery}
              statusFilter={statusFilter}
              onStartProcess={setStartDialogProcess}
            />
          </div>
        </div>
      </div>
      {startDialogProcess && (
        <ProcessStartDialog
          process={startDialogProcess}
          open={!!startDialogProcess}
          onOpenChange={(open) => !open && setStartDialogProcess(null)}
          folderId={selectedFolderId}
        />
      )}
      <Toaster richColors closeButton />
    </div>
  );
}
export function HomePage() {
  return (
    <QueryClientProvider client={queryClient}>
      <DashboardContent />
    </QueryClientProvider>
  );
}