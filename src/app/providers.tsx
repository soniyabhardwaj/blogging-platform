import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Tooltip } from 'radix-ui';
import { useState, type ReactNode } from 'react';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { ThemeProvider } from '@/features/theme/ThemeProvider';
import { useTheme } from '@/features/theme/theme-context';
import { isAppError } from '@/services';

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // Only retry errors that might fix themselves (not "not found" or "forbidden").
        retry: (count, error) =>
          count < 2 && (!isAppError(error) || error.code === 'network' || error.code === 'unknown'),
      },
    },
  });
}

function ThemedToaster() {
  const { resolved } = useTheme();
  return (
    <Toaster
      theme={resolved}
      position="bottom-center"
      toastOptions={{
        classNames: {
          toast: '!rounded-md !border !border-rule !bg-paper-raised !text-ink !shadow-pop !font-sans',
          description: '!text-ink-muted',
          actionButton: '!bg-ink !text-paper',
        },
      }}
    />
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <Tooltip.Provider delayDuration={350}>
            {children}
            <ThemedToaster />
          </Tooltip.Provider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
