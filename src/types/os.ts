export type ThreadState = 'new' | 'ready' | 'running' | 'waiting' | 'terminated';

export type SchedulingAlgorithm = 'FCFS' | 'SJF' | 'Priority' | 'RoundRobin';

export type ThreadingModel = 'OneToOne' | 'ManyToOne' | 'ManyToMany';

export interface Process {
  id: string;
  name: string;
  arrivalTime: number;
  burstTime: number;
  priority: number;
  state: ThreadState;
  remainingTime: number;
  startTime?: number;
  completionTime?: number;
  waitingTime?: number;
  turnaroundTime?: number;
  color: string;
}

export interface Thread {
  id: string;
  processId: string;
  state: ThreadState;
  kernelThread?: string;
  startTime: number;
  endTime?: number;
}

export interface GanttItem {
  processId: string;
  processName: string;
  start: number;
  end: number;
  color: string;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  processId?: string;
}
