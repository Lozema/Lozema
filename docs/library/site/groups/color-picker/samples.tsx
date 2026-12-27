/** @jsxImportSource react */
import * as Colors from '@lozema/react/color-picker';
import { useState } from 'react';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/color-picker/color-picker.css';

export const ColorPicker: Sample = ({ t }) => {
  const [color, setColor] = useState('#138296');
  const [recent, setRecent] = useState(['#8f520a', '#ffda6a']);
  return (
    <Colors.ColorPicker
      value={color} onChange={setColor} canFade
      recent={recent} onCommit={chosen => setRecent(before => [chosen, ...before.filter(one => one !== chosen)])}
      tokens={[{ name: 'accent', text: t('اللون الأساسي', 'Main color') }, { name: 'danger-text', text: t('الخطأ', 'Danger') }]}
      against={{ value: 'var(--lozema-bg-surface)', text: t('خلفية البطاقة', 'the card') }}
    />
  );
};
