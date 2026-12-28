/** @jsxImportSource react */
import { Callout, SidePanel, useTexts } from '@lozema/react';
import { loadForm, type DescribedData } from '@lozema/react/metadata';
import { resolveUrl } from '@serenity-is/corelib';
import { lazy, type ComponentType } from 'react';

interface Needed { description: DescribedData; onClose: () => void }

/** A panel that is loaded with its first use, together with what the server says about its form, such as `Sales.Category`. Without that nothing can be filled in, and the panel says so. */
export const withForm = <Props extends Needed>(form: string, title: string, load: () => Promise<ComponentType<Props>>) => lazy(async (): Promise<{ default: ComponentType<Omit<Props, 'description'>> }> => {
  try {
    const [Panel, description] = await Promise.all([load(), loadForm(form, { address: resolveUrl('~/api/metadata/v1') })]);
    return { default: props => <Panel {...{ ...props, description } as Props} /> };
  } catch {
    return { default: ({ onClose }) => <SidePanel open title={title} onClose={onClose}><Callout tone="danger" title={useTexts().loadFailed} /></SidePanel> };
  }
});
