import type { Project, ProjectMember, ProjectPart, ProjectTeam } from './projects.ts';

/** What a person can change in the panel of a project. An empty field is null. */
export interface ProjectForm {
  Name: string;
  Code: string;
  Description: string;
  FolderId: number | null;
  Status: Project['Status'];
  Priority: Project['Priority'];
  Visibility: Project['Visibility'];
  OwnerId: number;
  ManagerId: number | null;
  StartDate: string | null;
  TargetDate: string | null;
  EstimatedMinutes: number | null;
  ProgressBy: Project['ProgressBy'];
  Progress: number;
  Color: number;
  Icon: Project['Icon'];
  Tags: string[];
  Members: ProjectMember[];
  Teams: ProjectTeam[];
  Sections: ProjectPart[];
  Milestones: ProjectPart[];
}
export type FieldName = keyof ProjectForm;

const day = (value: string | undefined) => value?.slice(0, 10) ?? null;
export const formOf = (project: Project): ProjectForm => ({
  Name: project.Name, Code: project.Code, Description: project.Description ?? '', FolderId: project.FolderId ?? null, Status: project.Status, Priority: project.Priority, Visibility: project.Visibility,
  OwnerId: project.OwnerId, ManagerId: project.ManagerId ?? null, StartDate: day(project.StartDate), TargetDate: day(project.TargetDate), EstimatedMinutes: project.EstimatedMinutes ?? null,
  ProgressBy: project.ProgressBy, Progress: project.Progress, Color: project.Color, Icon: project.Icon, Tags: project.Tags ?? [],
  Members: (project.Members ?? []).map(({ UserId, Role }) => ({ UserId, Role })), Teams: (project.Teams ?? []).map(({ TeamId, Role }) => ({ TeamId, Role })),
  Sections: (project.Sections ?? []).map(({ Id, Name }) => ({ Id: Id!, Name })),
  Milestones: (project.Milestones ?? []).map(({ Id, Name, DueDate, CompletedDate }) => ({ Id: Id!, Name, DueDate: DueDate?.slice(0, 10) ?? null, CompletedDate: CompletedDate?.slice(0, 10) ?? null })),
});

const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
export const changedFields = (before: ProjectForm, after: ProjectForm): FieldName[] => (Object.keys(after) as FieldName[]).filter(name => !isSame(before[name], after[name]));
/** Only what differs, so that a field which somebody else changed meanwhile is not written back. */
export const changesOf = (before: ProjectForm, after: ProjectForm): Partial<ProjectForm> => Object.fromEntries(changedFields(before, after).map(name => [name, after[name]]));

/** Somebody else saved first: their project with the changes of this person on top. `both` are the fields that both changed to something else. */
export function mergeOver(before: ProjectForm, mine: ProjectForm, theirs: ProjectForm): { form: ProjectForm; both: FieldName[] } {
  const own = changedFields(before, mine);
  return { form: { ...theirs, ...changesOf(before, mine) }, both: own.filter(name => !isSame(before[name], theirs[name]) && !isSame(mine[name], theirs[name])) };
}

/** The list with one of its entries one place further up or down. */
export function stepped<One>(list: readonly One[], at: number, by: -1 | 1): One[] {
  const next = [...list];
  const [one] = next.splice(at, 1);
  if (one !== undefined) next.splice(at + by, 0, one);
  return next;
}
