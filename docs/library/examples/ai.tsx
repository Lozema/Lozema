/** @jsxImportSource react */
/* What stands around a text that AI writes, for the pictures. */
import { AiAnswer, AiButton, AiMark, AiNotice, AiReview, AiVersions, AiWritingAssistant, GuidedPrompt, QuickPrompts } from '../site/groups/ai/samples';
import { AiAnswerDone, AiAnswerFailed, AiAnswerStopped, AiAnswerWaiting, AiButtonMenus, AiMarkChecked, AiReviewShown, QuickPromptsRunning } from '../site/scenes';
import type { Example } from './main';
import { Part } from './Part';

export const ai: Example = t => (
  <>
    <h1>{t('واجهات الذكاء الاصطناعي', 'Working with AI')}</h1>
    <Part title={t('التنبيه والموافقة', 'Notice and consent')} wide><AiNotice t={t} /></Part>
    <Part title={t('العلامة', 'The mark')}><AiMark t={t} /><AiMarkChecked t={t} /></Part>
    <Part title={t('الزر', 'The button')}><AiButton t={t} /><AiButtonMenus t={t} /></Part>
    <Part title={t('الإجابة', 'The answer')} wide><AiAnswer t={t} /><AiAnswerWaiting t={t} /><AiAnswerDone t={t} /><AiAnswerStopped t={t} /><AiAnswerFailed t={t} /></Part>
    <Part title={t('طلبات سريعة', 'Quick prompts')} wide><QuickPrompts t={t} /><QuickPromptsRunning t={t} /></Part>
    <Part title={t('طلب موجّه', 'Guided prompt')} wide><GuidedPrompt t={t} /></Part>
    <Part title={t('النسخ', 'Versions')}><AiVersions t={t} /></Part>
    <Part title={t('مساعد الكتابة', 'Writing assistant')} wide><AiWritingAssistant t={t} /></Part>
    <Part title={t('مراجعة الاقتراحات', 'AI review')} wide><AiReview t={t} /><AiReviewShown t={t} /></Part>
  </>
);
