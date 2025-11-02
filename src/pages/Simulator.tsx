import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Process, SchedulingAlgorithm, ThreadingModel, Thread, GanttItem, LogEntry } from '@/types/os';
import { fcfsScheduling, sjfScheduling, priorityScheduling, roundRobinScheduling, generateProcessColor } from '@/utils/schedulers';
import { GanttChart } from '@/components/GanttChart';
import { ProcessTable } from '@/components/ProcessTable';
import { ThreadVisualizer } from '@/components/ThreadVisualizer';
import { LogPanel } from '@/components/LogPanel';
import { ThreadStateVisualizer } from '@/components/ThreadStateVisualizer';
import { SemaphoreVisualizer } from '@/components/SemaphoreVisualizer';
import { Cpu, Layers, Play, Plus, Trash2, Activity, Shuffle, Lock } from 'lucide-react';
import { toast } from 'sonner';

const Index = () => {
  const [processes, setProcesses] = useState<Process[]>([]);
  const [algorithm, setAlgorithm] = useState<SchedulingAlgorithm>('FCFS');
  const [quantum, setQuantum] = useState(2);
  const [ganttChart, setGanttChart] = useState<GanttItem[]>([]);
  const [scheduledProcesses, setScheduledProcesses] = useState<Process[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // Thread state
  const [threadingModel, setThreadingModel] = useState<ThreadingModel>('OneToOne');
  const [userThreads, setUserThreads] = useState<Thread[]>([]);
  const [kernelThreads, setKernelThreads] = useState<Thread[]>([]);

  // New process form
  const [newProcess, setNewProcess] = useState({
    name: '',
    arrivalTime: 0,
    burstTime: 1,
    priority: 1,
  });

  const addLog = (message: string, type: LogEntry['type'] = 'info', processId?: string) => {
    const log: LogEntry = {
      id: `log-${Date.now()}-${Math.random()}`,
      timestamp: Date.now(),
      type,
      message,
      processId,
    };
    setLogs(prev => [log, ...prev].slice(0, 100));
  };

  const addProcess = () => {
    if (!newProcess.name || newProcess.burstTime < 1) {
      toast.error('Please provide valid process details');
      return;
    }

    const process: Process = {
      id: `P${processes.length + 1}`,
      name: newProcess.name,
      arrivalTime: newProcess.arrivalTime,
      burstTime: newProcess.burstTime,
      priority: newProcess.priority,
      state: 'new',
      remainingTime: newProcess.burstTime,
      color: generateProcessColor(processes.length),
    };

    setProcesses([...processes, process]);
    addLog(`Process ${process.name} added to queue`, 'success', process.id);
    toast.success(`Process ${process.name} added`);

    setNewProcess({
      name: '',
      arrivalTime: 0,
      burstTime: 1,
      priority: 1,
    });
  };

  const addRandomProcess = () => {
    const randomArrival = Math.floor(Math.random() * 10);
    const randomBurst = Math.floor(Math.random() * 8) + 1;
    const randomPriority = Math.floor(Math.random() * 5) + 1;

    const process: Process = {
      id: `P${processes.length + 1}`,
      name: `Process ${processes.length + 1}`,
      arrivalTime: randomArrival,
      burstTime: randomBurst,
      priority: randomPriority,
      state: 'new',
      remainingTime: randomBurst,
      color: generateProcessColor(processes.length),
    };

    setProcesses([...processes, process]);
    addLog(`Random process ${process.name} added (AT: ${randomArrival}, BT: ${randomBurst}, P: ${randomPriority})`, 'success', process.id);
    toast.success(`Random ${process.name} added`);
  };

  const generateRandomProcesses = () => {
    const count = Math.floor(Math.random() * 4) + 3; // 3-6 processes
    for (let i = 0; i < count; i++) {
      setTimeout(() => addRandomProcess(), i * 100);
    }
    toast.success(`Generating ${count} random processes`);
  };

  const removeProcess = (id: string) => {
    const process = processes.find(p => p.id === id);
    setProcesses(processes.filter(p => p.id !== id));
    if (process) {
      addLog(`Process ${process.name} removed from queue`, 'warning', id);
      toast(`Process ${process.name} removed`);
    }
  };

  const clearAllProcesses = () => {
    setProcesses([]);
    setGanttChart([]);
    setScheduledProcesses([]);
    addLog('All processes cleared', 'warning');
    toast.success('All processes cleared');
  };

  const runScheduler = () => {
    if (processes.length === 0) {
      toast.error('Add at least one process first');
      return;
    }

    addLog(`Starting ${algorithm} scheduling algorithm`, 'info');

    let result;
    switch (algorithm) {
      case 'FCFS':
        result = fcfsScheduling(processes);
        break;
      case 'SJF':
        result = sjfScheduling(processes);
        break;
      case 'Priority':
        result = priorityScheduling(processes);
        break;
      case 'RoundRobin':
        result = roundRobinScheduling(processes, quantum);
        break;
    }

    setGanttChart(result.gantt);
    setScheduledProcesses(result.processes);
    
    result.processes.forEach(p => {
      addLog(
        `${p.name} completed - Wait: ${p.waitingTime}, Turnaround: ${p.turnaroundTime}`,
        'success',
        p.id
      );
    });

    toast.success('Scheduling completed!');
  };

  const addThread = (isKernel: boolean) => {
    const processId = `P${Math.floor(Math.random() * 1000)}`;
    const threadId = isKernel 
      ? `KT${kernelThreads.length + 1}`
      : `UT${userThreads.length + 1}`;

    const thread: Thread = {
      id: threadId,
      processId,
      state: 'ready',
      startTime: Date.now(),
    };

    if (isKernel) {
      setKernelThreads([...kernelThreads, thread]);
      addLog(`Kernel thread ${threadId} created`, 'success');
    } else {
      setUserThreads([...userThreads, thread]);
      addLog(`User thread ${threadId} created`, 'success');
    }

    toast.success(`${isKernel ? 'Kernel' : 'User'} thread created`);
  };

  const simulateThreadExecution = () => {
    if (userThreads.length === 0) {
      toast.error('Add user threads first');
      return;
    }

    const states: Thread['state'][] = ['ready', 'running', 'waiting', 'terminated'];
    
    setUserThreads(prev => prev.map(t => ({
      ...t,
      state: states[Math.floor(Math.random() * states.length)]
    })));

    setKernelThreads(prev => prev.map(t => ({
      ...t,
      state: states[Math.floor(Math.random() * states.length)]
    })));

    addLog('Thread execution cycle simulated', 'info');
    toast('Threads updated');
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <header className="mb-8 animate-slide-up">
        <div className="flex items-center gap-3 mb-2">
          <Cpu className="text-primary animate-glow" size={40} />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            OS Simulator
          </h1>
        </div>
        <p className="text-muted-foreground">
          Interactive Operating System Concepts Visualizer - CPU Scheduling, Multithreading & Thread Synchronization
        </p>
      </header>

      <Tabs defaultValue="scheduling" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto">
          <TabsTrigger value="scheduling" className="gap-2">
            <Activity size={16} />
            CPU Scheduling
          </TabsTrigger>
          <TabsTrigger value="threading" className="gap-2">
            <Layers size={16} />
            Threading Models
          </TabsTrigger>
          <TabsTrigger value="synchronization" className="gap-2">
            <Lock size={16} />
            Synchronization
          </TabsTrigger>
          <TabsTrigger value="states" className="gap-2">
            <Cpu size={16} />
            Thread States
          </TabsTrigger>
        </TabsList>

        {/* CPU Scheduling Tab */}
        <TabsContent value="scheduling" className="space-y-6">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Control Panel */}
            <Card className="p-6 space-y-4 animate-scale-in">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Plus className="text-primary" size={20} />
                Add Process
              </h2>

              <div className="space-y-3">
                <div>
                  <Label htmlFor="name">Process Name</Label>
                  <Input
                    id="name"
                    value={newProcess.name}
                    onChange={e => setNewProcess({ ...newProcess, name: e.target.value })}
                    placeholder="e.g., P1"
                  />
                </div>

                <div>
                  <Label htmlFor="arrival">Arrival Time</Label>
                  <Input
                    id="arrival"
                    type="number"
                    min="0"
                    value={newProcess.arrivalTime}
                    onChange={e => setNewProcess({ ...newProcess, arrivalTime: parseInt(e.target.value) || 0 })}
                  />
                </div>

                <div>
                  <Label htmlFor="burst">Burst Time</Label>
                  <Input
                    id="burst"
                    type="number"
                    min="1"
                    value={newProcess.burstTime}
                    onChange={e => setNewProcess({ ...newProcess, burstTime: parseInt(e.target.value) || 1 })}
                  />
                </div>

                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Input
                    id="priority"
                    type="number"
                    min="1"
                    value={newProcess.priority}
                    onChange={e => setNewProcess({ ...newProcess, priority: parseInt(e.target.value) || 1 })}
                  />
                </div>

                <Button onClick={addProcess} className="w-full">
                  <Plus size={16} className="mr-2" />
                  Add Process
                </Button>

                <Button onClick={addRandomProcess} className="w-full" variant="secondary">
                  <Shuffle size={16} className="mr-2" />
                  Add Random Process
                </Button>

                <Button onClick={generateRandomProcesses} className="w-full" variant="outline">
                  <Shuffle size={16} className="mr-2" />
                  Generate Random Set
                </Button>
              </div>

              <div className="pt-4 border-t border-border">
                <Label htmlFor="algorithm">Scheduling Algorithm</Label>
                <Select value={algorithm} onValueChange={(v) => setAlgorithm(v as SchedulingAlgorithm)}>
                  <SelectTrigger id="algorithm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FCFS">First Come First Serve (FCFS)</SelectItem>
                    <SelectItem value="SJF">Shortest Job First (SJF)</SelectItem>
                    <SelectItem value="Priority">Priority Scheduling</SelectItem>
                    <SelectItem value="RoundRobin">Round Robin</SelectItem>
                  </SelectContent>
                </Select>

                {algorithm === 'RoundRobin' && (
                  <div className="mt-3">
                    <Label htmlFor="quantum">Time Quantum</Label>
                    <Input
                      id="quantum"
                      type="number"
                      min="1"
                      value={quantum}
                      onChange={e => setQuantum(parseInt(e.target.value) || 1)}
                    />
                  </div>
                )}

                <Button onClick={runScheduler} className="w-full mt-4" variant="default">
                  <Play size={16} className="mr-2" />
                  Run Scheduler
                </Button>

                {processes.length > 0 && (
                  <Button onClick={clearAllProcesses} className="w-full mt-2" variant="destructive">
                    <Trash2 size={16} className="mr-2" />
                    Clear All Processes
                  </Button>
                )}
              </div>

              {/* Process Queue */}
              <div className="pt-4 border-t border-border">
                <h3 className="font-semibold mb-3">Process Queue ({processes.length})</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {processes.map(p => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-2 rounded bg-muted hover:bg-muted/70 transition-colors"
                      style={{ borderLeft: `4px solid ${p.color}` }}
                    >
                      <span className="font-semibold text-sm">{p.name}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeProcess(p.id)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Results */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4">Gantt Chart</h2>
                <GanttChart items={ganttChart} />
              </Card>

              {scheduledProcesses.length > 0 && (
                <Card className="p-6">
                  <h2 className="text-xl font-semibold mb-4">Process Details</h2>
                  <ProcessTable processes={scheduledProcesses} />
                </Card>
              )}
            </div>
          </div>

          {/* Logs */}
          <LogPanel logs={logs} />
        </TabsContent>

        {/* Threading Models Tab */}
        <TabsContent value="threading" className="space-y-6">
          <Card className="p-6 animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Threading Model Visualizer</h2>
              <Select value={threadingModel} onValueChange={(v) => setThreadingModel(v as ThreadingModel)}>
                <SelectTrigger className="w-64">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="OneToOne">One-to-One</SelectItem>
                  <SelectItem value="ManyToOne">Many-to-One</SelectItem>
                  <SelectItem value="ManyToMany">Many-to-Many</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-4 mb-6">
              <Button onClick={() => addThread(false)}>
                <Plus size={16} className="mr-2" />
                Add User Thread
              </Button>
              <Button onClick={() => addThread(true)} variant="secondary">
                <Plus size={16} className="mr-2" />
                Add Kernel Thread
              </Button>
              <Button onClick={simulateThreadExecution} variant="outline">
                <Play size={16} className="mr-2" />
                Simulate Execution
              </Button>
            </div>

            <ThreadVisualizer
              model={threadingModel}
              userThreads={userThreads}
              kernelThreads={kernelThreads}
            />
          </Card>

          <LogPanel logs={logs} />
        </TabsContent>

        {/* Synchronization Tab */}
        <TabsContent value="synchronization" className="space-y-6">
          <Card className="p-6 animate-scale-in">
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Lock className="text-primary" />
              Semaphore Synchronization
            </h2>
            <p className="text-muted-foreground mb-6">
              Visualize how semaphores control access to shared resources and prevent race conditions
            </p>
            <SemaphoreVisualizer />
          </Card>

          <LogPanel logs={logs} />
        </TabsContent>

        {/* Thread States Tab */}
        <TabsContent value="states" className="space-y-6 animate-fade-in">
          <ThreadStateVisualizer />
          
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Understanding Thread Synchronization</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                Thread synchronization is crucial for managing concurrent access to shared resources. 
                Monitors provide a high-level synchronization mechanism that ensures mutual exclusion.
              </p>
              <div className="grid md:grid-cols-2 gap-4 mt-6">
                <div className="bg-muted p-4 rounded-lg">
                  <h3 className="font-semibold text-foreground mb-2">Monitor Features</h3>
                  <ul className="space-y-1 text-sm">
                    <li>• Mutual exclusion automatically enforced</li>
                    <li>• Condition variables for synchronization</li>
                    <li>• Wait and signal operations</li>
                    <li>• Prevents race conditions</li>
                  </ul>
                </div>
                <div className="bg-muted p-4 rounded-lg">
                  <h3 className="font-semibold text-foreground mb-2">Benefits</h3>
                  <ul className="space-y-1 text-sm">
                    <li>• Simpler than semaphores</li>
                    <li>• Less error-prone</li>
                    <li>• Built-in safety mechanisms</li>
                    <li>• Better code organization</li>
                  </ul>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Index;
