import { LogEntry } from '@/types/os';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Info, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

interface LogPanelProps {
  logs: LogEntry[];
}

export const LogPanel = ({ logs }: LogPanelProps) => {
  const getIcon = (type: LogEntry['type']) => {
    switch (type) {
      case 'info': return <Info className="text-secondary" size={16} />;
      case 'success': return <CheckCircle className="text-primary" size={16} />;
      case 'warning': return <AlertTriangle className="text-accent" size={16} />;
      case 'error': return <XCircle className="text-destructive" size={16} />;
    }
  };

  return (
    <div className="bg-card rounded-lg border border-border p-4">
      <h3 className="text-lg font-semibold mb-4">System Logs</h3>
      <ScrollArea className="h-[400px]">
        <div className="space-y-2">
          {logs.length === 0 ? (
            <p className="text-muted-foreground text-sm">No logs yet. Start running processes to see activity.</p>
          ) : (
            logs.map(log => (
              <div
                key={log.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors animate-slide-up"
              >
                {getIcon(log.type)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-mono break-words">{log.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
};
