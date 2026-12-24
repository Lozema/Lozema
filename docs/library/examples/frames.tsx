/** @jsxImportSource react */
/* The frame of an application, each time with another part open, for the pictures. Every one is a whole page. */
import { AppShell, HeaderBar, IconRail, LanguageSwitch, MobileDrawer, NotificationCenter, QuickSearch, Sidebar, SkipLink, ThemeSwitch, UserMenu } from '../site/groups/shell/samples';
import type { Example } from './main';

export const frames: Record<string, Example> = {
  'frame-shell': t => <AppShell t={t} values={{ side: 'open', sections: true, unread: 3 }} />,
  'frame-header': t => <HeaderBar t={t} values={{ search: false, unread: 120 }} />,
  'frame-side': t => <Sidebar t={t} values={{ limited: true }} />,
  'frame-list': t => <IconRail t={t} values={{ sections: false }} />,
  'frame-drawer': t => <MobileDrawer t={t} values={{ open: true }} />,
  'frame-skip': t => <SkipLink t={t} values={{ focused: true }} />,
  'frame-account': t => <UserMenu t={t} values={{ open: true }} />,
  'frame-languages': t => <LanguageSwitch t={t} values={{ open: true }} />,
  'frame-looks': t => <ThemeSwitch t={t} values={{ open: true }} />,
  'frame-search': t => <QuickSearch t={t} values={{ open: true, records: 'found' }} />,
  'frame-notices': t => <NotificationCenter t={t} values={{ open: true, unread: 2 }} />,
};
