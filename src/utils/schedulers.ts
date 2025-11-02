import { Process, GanttItem } from '@/types/os';

export const generateProcessColor = (index: number): string => {
  const colors = [
    'hsl(262, 83%, 58%)',
    'hsl(142, 76%, 56%)',
    'hsl(48, 96%, 53%)',
    'hsl(0, 84%, 60%)',
    'hsl(217, 91%, 60%)',
    'hsl(280, 100%, 70%)',
    'hsl(160, 100%, 50%)',
    'hsl(30, 100%, 60%)',
  ];
  return colors[index % colors.length];
};

export const fcfsScheduling = (processes: Process[]): { gantt: GanttItem[], processes: Process[] } => {
  const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
  const gantt: GanttItem[] = [];
  let currentTime = 0;

  const updatedProcesses = sorted.map(process => {
    const startTime = Math.max(currentTime, process.arrivalTime);
    const completionTime = startTime + process.burstTime;

    gantt.push({
      processId: process.id,
      processName: process.name,
      start: startTime,
      end: completionTime,
      color: process.color,
    });

    currentTime = completionTime;

    return {
      ...process,
      startTime,
      completionTime,
      turnaroundTime: completionTime - process.arrivalTime,
      waitingTime: startTime - process.arrivalTime,
      state: 'terminated' as const,
    };
  });

  return { gantt, processes: updatedProcesses };
};

export const sjfScheduling = (processes: Process[]): { gantt: GanttItem[], processes: Process[] } => {
  const sorted = [...processes];
  const gantt: GanttItem[] = [];
  const completed: Process[] = [];
  let currentTime = 0;

  while (completed.length < sorted.length) {
    const available = sorted.filter(
      p => p.arrivalTime <= currentTime && !completed.includes(p)
    );

    if (available.length === 0) {
      currentTime = Math.min(...sorted.filter(p => !completed.includes(p)).map(p => p.arrivalTime));
      continue;
    }

    const shortest = available.reduce((min, p) => p.burstTime < min.burstTime ? p : min);
    const startTime = currentTime;
    const completionTime = startTime + shortest.burstTime;

    gantt.push({
      processId: shortest.id,
      processName: shortest.name,
      start: startTime,
      end: completionTime,
      color: shortest.color,
    });

    const updated = {
      ...shortest,
      startTime,
      completionTime,
      turnaroundTime: completionTime - shortest.arrivalTime,
      waitingTime: startTime - shortest.arrivalTime,
      state: 'terminated' as const,
    };

    completed.push(updated);
    currentTime = completionTime;
  }

  return { gantt, processes: completed };
};

export const priorityScheduling = (processes: Process[]): { gantt: GanttItem[], processes: Process[] } => {
  const sorted = [...processes];
  const gantt: GanttItem[] = [];
  const completed: Process[] = [];
  let currentTime = 0;

  while (completed.length < sorted.length) {
    const available = sorted.filter(
      p => p.arrivalTime <= currentTime && !completed.includes(p)
    );

    if (available.length === 0) {
      currentTime = Math.min(...sorted.filter(p => !completed.includes(p)).map(p => p.arrivalTime));
      continue;
    }

    const highest = available.reduce((max, p) => p.priority > max.priority ? p : max);
    const startTime = currentTime;
    const completionTime = startTime + highest.burstTime;

    gantt.push({
      processId: highest.id,
      processName: highest.name,
      start: startTime,
      end: completionTime,
      color: highest.color,
    });

    const updated = {
      ...highest,
      startTime,
      completionTime,
      turnaroundTime: completionTime - highest.arrivalTime,
      waitingTime: startTime - highest.arrivalTime,
      state: 'terminated' as const,
    };

    completed.push(updated);
    currentTime = completionTime;
  }

  return { gantt, processes: completed };
};

export const roundRobinScheduling = (processes: Process[], quantum: number): { gantt: GanttItem[], processes: Process[] } => {
  const queue = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime).map(p => ({ ...p, remainingTime: p.burstTime }));
  const gantt: GanttItem[] = [];
  const completed: Process[] = [];
  let currentTime = 0;
  let readyQueue: typeof queue = [];

  while (completed.length < processes.length) {
    // Add newly arrived processes to ready queue
    readyQueue.push(...queue.filter(p => p.arrivalTime <= currentTime && !readyQueue.includes(p) && !completed.some(c => c.id === p.id)));

    if (readyQueue.length === 0) {
      currentTime++;
      continue;
    }

    const current = readyQueue.shift()!;
    const executeTime = Math.min(quantum, current.remainingTime);
    const startTime = currentTime;
    const endTime = startTime + executeTime;

    gantt.push({
      processId: current.id,
      processName: current.name,
      start: startTime,
      end: endTime,
      color: current.color,
    });

    current.remainingTime -= executeTime;
    currentTime = endTime;

    if (current.remainingTime > 0) {
      readyQueue.push(current);
    } else {
      completed.push({
        ...current,
        completionTime: currentTime,
        turnaroundTime: currentTime - current.arrivalTime,
        waitingTime: currentTime - current.arrivalTime - current.burstTime,
        state: 'terminated' as const,
      });
    }
  }

  return { gantt, processes: completed };
};
