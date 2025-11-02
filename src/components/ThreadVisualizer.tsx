import { Thread, ThreadingModel } from '@/types/os';
import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

interface ThreadVisualizerProps {
  model: ThreadingModel;
  userThreads: Thread[];
  kernelThreads: Thread[];
}

export const ThreadVisualizer = ({ model, userThreads, kernelThreads }: ThreadVisualizerProps) => {
  const [connections, setConnections] = useState<Array<{ user: string; kernel: string }>>([]);

  useEffect(() => {
    const newConnections: Array<{ user: string; kernel: string }> = [];

    if (model === 'OneToOne') {
      userThreads.forEach((ut, i) => {
        if (kernelThreads[i]) {
          newConnections.push({ user: ut.id, kernel: kernelThreads[i].id });
        }
      });
    } else if (model === 'ManyToOne') {
      userThreads.forEach(ut => {
        if (kernelThreads[0]) {
          newConnections.push({ user: ut.id, kernel: kernelThreads[0].id });
        }
      });
    } else if (model === 'ManyToMany') {
      userThreads.forEach((ut, i) => {
        const kernelIndex = i % kernelThreads.length;
        if (kernelThreads[kernelIndex]) {
          newConnections.push({ user: ut.id, kernel: kernelThreads[kernelIndex].id });
        }
      });
    }

    setConnections(newConnections);
  }, [model, userThreads, kernelThreads]);

  const getStateColor = (state: string) => {
    switch (state) {
      case 'new': return 'bg-[hsl(var(--state-new))]';
      case 'ready': return 'bg-[hsl(var(--state-ready))]';
      case 'running': return 'bg-[hsl(var(--state-running))]';
      case 'waiting': return 'bg-[hsl(var(--state-waiting))]';
      case 'terminated': return 'bg-[hsl(var(--state-terminated))]';
      default: return 'bg-muted';
    }
  };

  return (
    <div className="relative bg-card p-8 rounded-lg border border-border">
      <div className="grid grid-cols-2 gap-16">
        {/* User Threads */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary mb-6">User Threads</h3>
          <div className="space-y-3">
            {userThreads.map((thread, index) => (
              <div
                key={thread.id}
                className={`p-4 rounded-lg border-2 thread-transition ${getStateColor(thread.state)} animate-slide-in`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-background">{thread.id}</span>
                  <span className="text-xs px-2 py-1 bg-background/20 rounded text-background">
                    {thread.state.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Connection Lines */}
        <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col gap-6">
          {connections.map((conn, index) => (
            <div
              key={`${conn.user}-${conn.kernel}`}
              className="flex items-center animate-fade-in"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              <ArrowRight className="text-primary animate-pulse-glow" size={32} />
            </div>
          ))}
        </div>

        {/* Kernel Threads */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-secondary mb-6">Kernel Threads</h3>
          <div className="space-y-3">
            {kernelThreads.map((thread, index) => (
              <div
                key={thread.id}
                className={`p-4 rounded-lg border-2 thread-transition ${getStateColor(thread.state)} animate-slide-in`}
                style={{ animationDelay: `${index * 0.1 + 0.2}s` }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-background">{thread.id}</span>
                  <span className="text-xs px-2 py-1 bg-background/20 rounded text-background">
                    {thread.state.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Model Description */}
      <div className="mt-8 p-4 bg-muted rounded-lg border border-border/50">
        <p className="text-sm text-muted-foreground">
          {model === 'OneToOne' && 'Each user thread maps to exactly one kernel thread. Provides true concurrency but can be resource-intensive.'}
          {model === 'ManyToOne' && 'Multiple user threads map to a single kernel thread. Efficient but limits parallelism.'}
          {model === 'ManyToMany' && 'Multiple user threads map to multiple kernel threads. Combines efficiency with true concurrency.'}
        </p>
      </div>
    </div>
  );
};
