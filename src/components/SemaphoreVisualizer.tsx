import { useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Lock, Unlock, Plus, Play } from 'lucide-react';
import { toast } from 'sonner';

interface SemaphoreProcess {
  id: string;
  name: string;
  state: 'waiting' | 'running' | 'completed';
  color: string;
}

export const SemaphoreVisualizer = () => {
  const [semaphoreValue, setSemaphoreValue] = useState(2);
  const [maxValue] = useState(2);
  const [processes, setProcesses] = useState<SemaphoreProcess[]>([]);
  const [waitQueue, setWaitQueue] = useState<SemaphoreProcess[]>([]);
  const [runningProcesses, setRunningProcesses] = useState<SemaphoreProcess[]>([]);

  const colors = ['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#06B6D4'];

  const addProcess = () => {
    const newProcess: SemaphoreProcess = {
      id: `P${processes.length + 1}`,
      name: `Process ${processes.length + 1}`,
      state: 'waiting',
      color: colors[processes.length % colors.length]
    };
    setProcesses([...processes, newProcess]);
    setWaitQueue([...waitQueue, newProcess]);
    toast.success(`${newProcess.name} added to queue`);
  };

  const wait = () => {
    if (waitQueue.length === 0) {
      toast.error('No processes in wait queue');
      return;
    }

    if (semaphoreValue > 0) {
      const process = waitQueue[0];
      const updatedProcess = { ...process, state: 'running' as const };
      
      setWaitQueue(waitQueue.slice(1));
      setRunningProcesses([...runningProcesses, updatedProcess]);
      setSemaphoreValue(semaphoreValue - 1);
      
      toast.success(`${process.name} acquired semaphore (value: ${semaphoreValue - 1})`);
    } else {
      toast.warning('Semaphore at 0 - process must wait');
    }
  };

  const signal = () => {
    if (runningProcesses.length === 0) {
      toast.error('No running processes to signal');
      return;
    }

    const process = runningProcesses[0];
    const updatedProcess = { ...process, state: 'completed' as const };
    
    setRunningProcesses(runningProcesses.slice(1));
    setSemaphoreValue(Math.min(semaphoreValue + 1, maxValue));
    
    toast.success(`${process.name} released semaphore (value: ${semaphoreValue + 1})`);

    // Auto-run next process if available
    if (waitQueue.length > 0 && semaphoreValue + 1 > 0) {
      setTimeout(() => wait(), 500);
    }
  };

  const autoRun = () => {
    if (waitQueue.length === 0) {
      toast.error('Add processes first');
      return;
    }

    const runCycle = () => {
      if (waitQueue.length > 0 && semaphoreValue > 0) {
        wait();
        setTimeout(() => {
          if (runningProcesses.length > 0) {
            signal();
            setTimeout(runCycle, 1000);
          }
        }, 2000);
      }
    };

    runCycle();
    toast.info('Auto-running simulation');
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card className="p-6">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-4 items-center">
            <Button onClick={addProcess}>
              <Plus size={16} className="mr-2" />
              Add Process
            </Button>
            <Button onClick={wait} variant="secondary">
              <Lock size={16} className="mr-2" />
              Wait (P)
            </Button>
            <Button onClick={signal} variant="secondary">
              <Unlock size={16} className="mr-2" />
              Signal (V)
            </Button>
            <Button onClick={autoRun} variant="outline">
              <Play size={16} className="mr-2" />
              Auto Run
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Semaphore Value:</span>
            <Badge 
              variant={semaphoreValue > 0 ? "default" : "destructive"}
              className="text-lg px-4 py-2"
            >
              {semaphoreValue}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Visualization */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Wait Queue */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Lock className="text-yellow-500" size={20} />
            Wait Queue ({waitQueue.length})
          </h3>
          <div className="space-y-2">
            {waitQueue.map((process, index) => (
              <div
                key={process.id}
                className="p-4 rounded-lg border-2 animate-fade-in"
                style={{ 
                  borderColor: process.color,
                  backgroundColor: `${process.color}20`
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{process.name}</span>
                  {index === 0 && (
                    <Badge variant="secondary">Next</Badge>
                  )}
                </div>
              </div>
            ))}
            {waitQueue.length === 0 && (
              <div className="text-center text-muted-foreground py-8">
                No processes waiting
              </div>
            )}
          </div>
        </Card>

        {/* Running */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Play className="text-green-500" size={20} />
            Running ({runningProcesses.length}/{maxValue})
          </h3>
          <div className="space-y-2">
            {runningProcesses.map((process) => (
              <div
                key={process.id}
                className="p-4 rounded-lg border-2 animate-scale-in"
                style={{ 
                  borderColor: process.color,
                  backgroundColor: `${process.color}40`
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{process.name}</span>
                  <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                </div>
              </div>
            ))}
            {runningProcesses.length === 0 && (
              <div className="text-center text-muted-foreground py-8">
                No running processes
              </div>
            )}
          </div>
        </Card>

        {/* Completed */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Unlock className="text-blue-500" size={20} />
            Completed
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {processes.filter(p => p.state === 'completed').map((process) => (
              <div
                key={process.id}
                className="p-4 rounded-lg border opacity-60"
                style={{ 
                  borderColor: process.color,
                  backgroundColor: `${process.color}10`
                }}
              >
                <span className="font-semibold">{process.name}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Explanation */}
      <Card className="p-6 bg-muted/50">
        <h3 className="font-semibold mb-3">Semaphore Operations</h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm text-muted-foreground">
          <div>
            <strong className="text-foreground">Wait (P Operation):</strong>
            <ul className="mt-2 space-y-1 ml-4">
              <li>• Decrements semaphore value</li>
              <li>• If value ≥ 0, process enters critical section</li>
              <li>• If value &lt; 0, process blocks in wait queue</li>
            </ul>
          </div>
          <div>
            <strong className="text-foreground">Signal (V Operation):</strong>
            <ul className="mt-2 space-y-1 ml-4">
              <li>• Increments semaphore value</li>
              <li>• Wakes up one waiting process</li>
              <li>• Ensures mutual exclusion</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};
