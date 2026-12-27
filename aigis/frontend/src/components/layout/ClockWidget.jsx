import { Glass } from '@/components/ui';
import { useFetch } from '@/hooks/useFetch';
import { useAct } from '@/hooks/useAct';
import { fmtTime } from '@/utils/format';
import { staffService } from '@/services';
import { ShiftPlanner } from './ShiftPlanner';

export function ClockWidget() {
  const { data, reload } = useFetch(staffService.shift);
  const act = useAct();
  const open = data?.open;
  const tap = () => act(async () => { await staffService.clock(open ? 'out' : 'in'); reload(); }, open ? 'Clocked out' : 'Clocked in');
  return (
    <Glass className="clock">
      <div className="row"><span className={`pulse ${open ? 'on' : ''}`} />
        <span className="sm">{open ? `On shift since ${fmtTime(open.clockIn)}` : 'Off shift'}</span>
        <button className={`btn sm ${open ? 'ghost' : ''}`} onClick={tap}>{open ? 'Clock out' : 'Clock in'}</button></div>
      <ShiftPlanner />
    </Glass>
  );
}
