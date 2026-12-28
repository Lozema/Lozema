/** @jsxImportSource react */
import { Badge } from '@lozema/react';
import { ICONS, type PageData } from './products.ts';

export const StatusBadge = ({ page, status }: { page: Pick<PageData, 'Statuses' | 'Tones'>; status: string }) => <Badge tone={page.Tones.Statuses[status]} icon={ICONS[status]}>{page.Statuses[status] ?? status}</Badge>;
