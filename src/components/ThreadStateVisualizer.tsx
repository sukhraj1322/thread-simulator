import { ThreadState } from '@/types/os';
import { ArrowRight } from 'lucide-react';

export const ThreadStateVisualizer = () => {
  const states: Array<{ state: ThreadState; label: string; color: string }> = [
    { state: 'new', label: 'New', color: 'bg-[hsl(var(--state-new))]' },
    { state: 'ready', label: 'Ready', color: 'bg-[hsl(var(--state-ready))]' },
    { state: 'running', label: 'Running', color: 'bg-[hsl(var(--state-running))]' },
    { state: 'waiting', label: 'Waiting', color: 'bg-[hsl(var(--state-waiting))]' },
    { state: 'terminated', label: 'Terminated', color: 'bg-[hsl(var(--state-terminated))]' },
  ];

  return (
    <div className="bg-card p-6 rounded-lg border border-border">
      <h3 className="text-lg font-semibold mb-6">Thread State Lifecycle</h3>
      
      <div className="flex items-center justify-between flex-wrap gap-4">
        {states.map((state, index) => (
          <div key={state.state} className="flex items-center gap-4">
            <div className={`${state.color} p-4 rounded-lg border-2 border-background/20 shadow-lg animate-scale-in`}
                 style={{ animationDelay: `${index * 0.1}s` }}>
              <p className="font-bold text-background">{state.label}</p>
            </div>
            {index < states.length - 1 && (
              <ArrowRight className="text-muted-foreground animate-pulse" size={24} />
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-2 text-sm text-muted-foreground">
        <p><strong className="text-foreground">New:</strong> Thread is created but not yet started</p>
        <p><strong className="text-foreground">Ready:</strong> Thread is ready to run, waiting for CPU</p>
        <p><strong className="text-foreground">Running:</strong> Thread is currently executing on CPU</p>
        <p><strong className="text-foreground">Waiting:</strong> Thread is blocked, waiting for I/O or event</p>
        <p><strong className="text-foreground">Terminated:</strong> Thread has finished execution</p>
      </div>
    </div>
  );
};
