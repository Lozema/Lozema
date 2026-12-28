/** @jsxImportSource react */
import { formatDate } from '@lozema/core';
import { Badge, Icon, ProgressBar } from '@lozema/react';
import { stringFormat } from '@serenity-is/corelib';
import { reader, say } from '../../Shared/page.tsx';
import { todayHere } from '../client.ts';
import { number } from '../parts.tsx';
import { isLate, progressOf, STATUS_TONES, words, type Project } from './projects.ts';

export const text = (key: string, ...values: string[]): string => stringFormat(say(`Site.ProjectPage.${key}`), ...values);
export const field = (name: string): string => say(`Db.Tasks.Project.${name}`);

/** The icon of a project in its color. It says nothing that is not beside it in words. */
export const ProjectIcon = ({ project }: { project: Pick<Project, 'Color' | 'Icon'> }) => <span className="project-icon" data-color={project.Color}><Icon name={project.Icon} /></span>;
export const ProjectBadge = ({ project }: { project: Project }) => <Badge tone={STATUS_TONES[project.Status]}>{words.Statuses[project.Status]}</Badge>;
export const Day = ({ value }: { value: string }) => <time dateTime={value.slice(0, 10)}><bdi className="lz-num" dir="ltr">{formatDate(value.slice(0, 10), reader)}</bdi></time>;

/** The day it should be done. A late project says so in words. */
export function TargetDay({ project }: { project: Project }) {
  if (!project.TargetDate) return null;
  const late = isLate(project, todayHere());
  return <span className={late ? 'task-due task-late' : 'task-due'}><Icon name={late ? 'alert' : 'calendar'} /><span className="lz-sr">{late ? text('Late') : field('TargetDate')}: </span><Day value={project.TargetDate} /></span>;
}

export function ProjectProgress({ project, tasks = project.Tasks ?? 0, done = project.TasksDone ?? 0 }: { project: Project; tasks?: number; done?: number }) {
  const part = progressOf(project, tasks, done);
  if (part === null) return <span className="lz-muted">{text('NoTasks')}</span>;
  return <ProgressBar label={project.ProgressBy === 'manual' ? field('Progress') : text('DoneOf', number(done), number(tasks))} value={part} />;
}
