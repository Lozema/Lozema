/** @jsxImportSource react */
import * as L from '@lozema/react';
import * as Ai from '@lozema/react/ai';
import * as AiReviews from '@lozema/react/ai-review';
import * as AiWriting from '@lozema/react/ai-writing';
import { useState } from 'react';
import type { Sample } from '../../samples';
// oxlint-disable-next-line import/no-unassigned-import -- a style sheet has nothing to assign
import '../../../../../src/Lozema.Core/components/ai/ai.css';

export const AiNotice: Sample = ({ t }) => {
  const [answer, setAnswer] = useState<string | null>(null);
  if (answer) return <L.Callout tone="success" title={answer} />;
  return (
    <Ai.AiNotice
      canRemember href="#rules"
      onAccept={remember => setAnswer(remember ? t('وافقت، ولن يظهر السؤال مرة أخرى', 'You agreed and are not asked again') : t('وافقت هذه المرة', 'You agreed this time'))}
      onDecline={() => setAnswer(t('لم توافق، ولم يُرسل شيء', 'You did not agree, and nothing was sent'))}
    >
      {t('يُرسل وصف المنتج إلى خدمة ذكاء اصطناعي. راجع النص قبل حفظه.', 'The description of the product is sent to an AI service. Check the text before you save it.')}
    </Ai.AiNotice>
  );
};

export const AiMark: Sample = ({ t }) => (
  <L.Field label={t('وصف المنتج', 'Description of the product')} hint={<Ai.AiMark />}>
    <L.TextArea value={t('كرسي مكتب بظهر شبكي وارتفاع قابل للتعديل.', 'An office chair with a mesh back and an adjustable height.')} />
  </L.Field>
);

export const AiAnswer: Sample = ({ t }) => {
  /* Stands in for your own server, which answers part by part: fetch(address, { method: 'POST', body, signal }).then(textOf) */
  const pretend = async function* (whole: string) {
    for (const word of whole.split(/(?<= )/)) {
      await new Promise(resolve => { setTimeout(resolve, 60); });
      yield word;
    }
  };
  const answer = Ai.useAiAnswer(() => pretend(t('كرسي مكتب مريح بظهر شبكي يسمح بمرور الهواء، وارتفاع قابل للتعديل، ومسند للذراعين.', 'A comfortable office chair with a mesh back that lets air through, an adjustable height and armrests.')));
  return (
    <>
      <p><Ai.AiButton label={t('اكتب وصفًا', 'Write a description')} state={answer.state} onStart={() => answer.start(null)} onStop={answer.stop} /></p>
      <Ai.AiAnswer label={t('وصف المنتج', 'Description of the product')} state={answer.state} text={answer.text} actions={<Ai.AiVersions count={answer.versions.length} at={answer.at} onShow={answer.show} onAgain={answer.again} />} />
    </>
  );
};

export const AiButton: Sample = ({ t }) => {
  const [state, setState] = useState<Ai.AiState>('idle');
  return <Ai.AiButton label={t('اكتب وصفًا', 'Write a description')} state={state} onStart={() => setState('writing')} onStop={() => setState('stopped')} />;
};

export const QuickPrompts: Sample = ({ t }) => {
  const [chosen, setChosen] = useState('');
  return (
    <>
      <Ai.QuickPrompts
        label={t('مساعدة في الوصف', 'Help with the description')} most={3} onChoose={setChosen}
        prompts={[
          { id: 'shorter', text: t('اختصر النص', 'Make it shorter') },
          { id: 'friendly', text: t('أسلوب ودود', 'Friendlier') },
          { id: 'translate', text: t('ترجمة', 'Translate'), icon: 'globe', items: [{ id: 'translate-en', text: t('إلى الإنجليزية', 'To English') }, { id: 'translate-fr', text: t('إلى الفرنسية', 'To French') }] },
          { id: 'points', text: t('حوّله إلى نقاط', 'Turn it into points') },
          { id: 'title', text: t('اقترح عنوانًا', 'Suggest a title') },
        ]}
      />
      <p className="lz-muted">{t('ما يصل إلى الصفحة:', 'What the page gets:')} <bdi>{chosen || '–'}</bdi></p>
    </>
  );
};

export const GuidedPrompt: Sample = ({ t }) => {
  const [values, setValues] = useState<Ai.PromptValues>({ kind: null, words: 60, price: false });
  const [asked, setAsked] = useState('');
  return (
    <>
      <Ai.GuidedPrompt
        label={t('نص عن المنتج', 'A text about the product')} values={values} onChange={setValues} onStop={() => setAsked('')} askLabel={t('اكتب النص', 'Write the text')}
        onAsk={choices => setAsked(JSON.stringify(choices))}
        parts={[
          { id: 'kind', kind: 'choice', label: t('نوع النص', 'Kind of text'), required: true, items: [{ value: 'shop', text: t('وصف للمتجر', 'Description for the shop') }, { value: 'mail', text: t('رسالة لعميل', 'Message to a customer') }] },
          { id: 'readers', kind: 'choices', label: t('القراء', 'Readers'), items: [{ value: 'home', text: t('أفراد', 'People at home') }, { value: 'work', text: t('شركات', 'Companies') }] },
          { id: 'words', kind: 'number', label: t('الطول', 'Length'), min: 20, max: 300, unit: t('كلمة', 'words') },
          { id: 'about', kind: 'text', label: t('ركّز على', 'Focus on'), maxLength: 80 },
          { id: 'price', kind: 'switch', label: t('اذكر السعر', 'Mention the price') },
        ]}
      />
      {asked ? <p className="lz-muted">{t('ما يصل إلى الخادم:', 'What the server gets:')} <code dir="ltr">{asked}</code></p> : null}
    </>
  );
};

export const AiVersions: Sample = ({ t }) => {
  const [texts, setTexts] = useState([t('كرسي مكتب مريح.', 'A comfortable office chair.'), t('كرسي بظهر شبكي لساعات عمل طويلة.', 'A chair with a mesh back for long hours.')]);
  const [at, setAt] = useState(1);
  return (
    <>
      <p>{texts[at]}</p>
      <div className="lz-ai-actions">
        <Ai.AiVersions count={texts.length} at={at} onShow={setAt} onAgain={() => {
          setTexts([...texts, t('كرسي مكتب يتعدل ارتفاعه ليناسبك.', 'An office chair that adjusts to your height.')]);
          setAt(texts.length);
        }} />
      </div>
    </>
  );
};

export const AiWritingAssistant: Sample = ({ t }) => {
  const [text, setText] = useState(t('هذا الكرسي هو كرسي للمكتب وله ظهر من الشبك ويمكن تعديل ارتفاعه.', 'This chair is a chair for the office and it has a back made of mesh and its height can be changed.'));
  /* Stands in for your own server, which answers part by part: fetch(address, { method: 'POST', body, signal }).then(textOf) */
  const pretend = async function* (whole: string) {
    for (const word of whole.split(/(?<= )/)) {
      await new Promise(resolve => { setTimeout(resolve, 60); });
      yield word;
    }
  };
  return (
    <L.Field label={t('وصف المنتج', 'Description of the product')}>
      <AiWriting.AiWritingAssistant
        prompts={[{ id: 'shorter', text: t('اختصر النص', 'Make it shorter') }, { id: 'friendly', text: t('أسلوب ودود', 'Friendlier') }]}
        ask={({ prompt }) => pretend(prompt === 'shorter' ? t('كرسي مكتب بظهر شبكي وارتفاع قابل للتعديل.', 'An office chair with a mesh back and an adjustable height.') : t('اجلس براحة! ظهر الكرسي الشبكي يبقيك منتعشًا، وارتفاعه يناسبك.', 'Sit back! The mesh keeps you cool, and the height fits you.'))}
      >
        <L.TextArea value={text} onChange={setText} />
      </AiWriting.AiWritingAssistant>
    </L.Field>
  );
};

export const AiReview: Sample = ({ t }) => {
  const [saved, setSaved] = useState<readonly AiReviews.ReviewDecision[]>();
  if (saved) return <L.Callout tone="success" title={t('حُفظت القرارات', 'The decisions are saved')}><code dir="ltr">{JSON.stringify(saved)}</code></L.Callout>;
  return (
    <AiReviews.AiReview
      label={t('اقتراحات للمنتج', 'Suggestions for the product')} onSave={setSaved}
      proposals={[
        { id: 'title', label: t('الاسم', 'Name'), before: t('كرسي', 'Chair'), after: t('كرسي مكتب شبكي', 'Mesh office chair'), reason: t('يبحث العملاء بهذا الاسم.', 'Customers search for this name.'), sources: [{ text: t('تقرير البحث', 'Search report'), href: '#search' }] },
        { id: 'weight', label: t('الوزن بالكيلوجرام', 'Weight in kilograms'), type: 'number', before: null, after: 12.5, reason: t('من ملف المورد، صفحة 3.', 'From the file of the supplier, page 3.') },
        { id: 'group', label: t('المجموعة', 'Group'), before: 'home', after: 'office', items: [{ value: 'home', text: t('المنزل', 'Home') }, { value: 'office', text: t('المكتب', 'Office') }] },
      ]}
    />
  );
};
