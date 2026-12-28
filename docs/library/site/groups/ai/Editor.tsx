/** @jsxImportSource react */
import * as L from '@lozema/react';
import * as AiWriting from '@lozema/react/ai-writing';
import * as Rich from '@lozema/react/rich-text';
import { useRef, useState } from 'react';
import type { Words } from '../../samples';
import { pretend } from './pretend';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/rich-text/rich-text.css';

/** The assistant beside the editor, in a file of its own because the editor is large. */
export default function Editor({ t }: { t: Words }) {
  const [text, setText] = useState(t('<p>كرسي له ظهر <strong>شبكي</strong>.</p><p>الوزن 12 كجم.</p>', '<p>A chair with a <strong>mesh</strong> back.</p><p>It weighs 12 kg.</p>'));
  const target = useRef<Rich.TextTarget>(null);
  return (
    <L.Field label={t('وصف المنتج', 'Description of the product')}>
      <AiWriting.AiWritingAssistant
        target={target} prompts={[{ id: 'friendly', text: t('أسلوب ودود', 'Friendlier') }]}
        renderSuggestion={html => <Rich.RichTextEditor readOnly value={html} aria-label={t('الاقتراح', 'The suggestion')} />}
        ask={({ isPart }) => pretend(isPart ? t('<p>من <em>الشبك</em> المريح</p>', '<p>comfortable <em>mesh</em></p>') : t('<p>اجلس براحة على ظهر <strong>شبكي</strong>.<script>alert</script></p>', '<p>Sit back on <strong>mesh</strong>.<script>alert</script></p>'), 20)}
      >
        <Rich.RichTextEditor value={text} onChange={setText} target={target} />
      </AiWriting.AiWritingAssistant>
    </L.Field>
  );
}
