import { Process } from '@/types/os';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface ProcessTableProps {
  processes: Process[];
}

export const ProcessTable = ({ processes }: ProcessTableProps) => {
  const avgWaitingTime = processes.reduce((sum, p) => sum + (p.waitingTime || 0), 0) / processes.length;
  const avgTurnaroundTime = processes.reduce((sum, p) => sum + (p.turnaroundTime || 0), 0) / processes.length;

  return (
    <div className="space-y-4 animate-slide-up">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Process</TableHead>
            <TableHead>Arrival</TableHead>
            <TableHead>Burst</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Start</TableHead>
            <TableHead>Completion</TableHead>
            <TableHead>Waiting</TableHead>
            <TableHead>Turnaround</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {processes.map(process => (
            <TableRow key={process.id} className="hover:bg-muted/50 transition-colors">
              <TableCell className="font-semibold" style={{ color: process.color }}>
                {process.name}
              </TableCell>
              <TableCell>{process.arrivalTime}</TableCell>
              <TableCell>{process.burstTime}</TableCell>
              <TableCell>{process.priority}</TableCell>
              <TableCell>{process.startTime ?? '-'}</TableCell>
              <TableCell>{process.completionTime ?? '-'}</TableCell>
              <TableCell>{process.waitingTime ?? '-'}</TableCell>
              <TableCell>{process.turnaroundTime ?? '-'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-card p-4 rounded-lg border border-primary/20">
          <p className="text-sm text-muted-foreground">Average Waiting Time</p>
          <p className="text-2xl font-bold text-primary">{avgWaitingTime.toFixed(2)}</p>
        </div>
        <div className="bg-card p-4 rounded-lg border border-secondary/20">
          <p className="text-sm text-muted-foreground">Average Turnaround Time</p>
          <p className="text-2xl font-bold text-secondary">{avgTurnaroundTime.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
};
