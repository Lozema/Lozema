import { addDays, fromMoment } from '@lozema/core';

export type TaskPartKey = 'tasksToday' | 'tasksOverdue' | 'tasksUpcoming' | 'tasksBlocked' | 'tasksDone' | 'tasksAwaiting' | 'tasksPriority' | 'tasksStatus' | 'tasksProject' | 'tasksWorkload' | 'tasksProgress' | 'tasksTrend' | 'tasksTime';
interface Named { name: string; link?: { href: string; text: string } }
/** TM-17.1. The parts of the dashboard that show tasks: the word for the title, and the page behind it. */
export const TASK_PARTS: Record<TaskPartKey, Named> = {
  tasksToday: { name: 'Today', link: { href: 'tasks/mine?due=today', text: 'Mine' } },
  tasksOverdue: { name: 'Overdue' },
  tasksUpcoming: { name: 'Upcoming' },
  tasksBlocked: { name: 'Blocked' },
  tasksDone: { name: 'Done' },
  tasksAwaiting: { name: 'Awaiting' },
  tasksPriority: { name: 'ByPriority' },
  tasksStatus: { name: 'ByStatus' },
  tasksProject: { name: 'ByProject' },
  tasksWorkload: { name: 'Workload' },
  tasksProgress: { name: 'Progress', link: { href: 'tasks/projects', text: 'AllProjects' } },
  tasksTrend: { name: 'Trend', link: { href: 'tasks/reports?report=ontime&by=time', text: 'AllReports' } },
  tasksTime: { name: 'Time', link: { href: 'tasks/reports?report=estimates&by=project', text: 'AllReports' } },
};

export const SHOWN = 5;
const Sort = ['DueDate', 'TaskId'];

/** What a part asks for. The list that it opens asks for the same, so its number and its list cannot differ. */
export function taskQuestion(of: TaskPartKey, days: number, zone: string, now = new Date().toISOString()): { service: string; request: object } {
  const list = (request: object) => ({ service: 'Tasks/Task/List', request: { Sort, Take: SHOWN, TimeZone: zone, ...request } });
  const groups = (By: string, Filter: object) => ({ service: 'Tasks/Report/Counts', request: { By, Filter, TimeZone: zone } });
  switch (of) {
    case 'tasksToday': return list({ Filter: { Scope: 'assigned', Open: true, Due: 'today' } });
    case 'tasksOverdue': return list({ Filter: { Open: true, Due: 'overdue' } });
    case 'tasksUpcoming': return list({ Filter: { Open: true, Due: 'week' } });
    case 'tasksBlocked': return list({ EqualityFilter: { State: 'blocked' } });
    case 'tasksDone': return list({ EqualityFilter: { State: 'done' }, Sort: ['CompletedDate DESC', 'TaskId DESC'] });
    case 'tasksAwaiting': return { service: 'Approvals/Approval/Waiting', request: {} };
    case 'tasksPriority': return groups('priority', { Open: true });
    case 'tasksStatus': return groups('status', {});
    case 'tasksProject': return groups('project', { Open: true });
    case 'tasksWorkload': return groups('assignee', { Open: true });
    case 'tasksProgress': return { service: 'Tasks/Project/List', request: { Sort: ['TargetDate', 'Name'], Criteria: ['is null', ['CompletedDate']], Take: SHOWN } };
    case 'tasksTrend':
    case 'tasksTime': {
      const To = fromMoment(now, zone).date;
      return { service: 'Tasks/Report/Read', request: { TimeZone: zone, Filter: { Report: { Key: of === 'tasksTime' ? 'estimates' : 'ontime', By: 'time', From: addDays(To, 1 - days), To } } } };
    }
  }
}
