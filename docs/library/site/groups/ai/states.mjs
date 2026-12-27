export const states = {
  AiNotice: [
    ['consent', '.lz-ai-notice input[type=checkbox]', { name: ['يطلب الموافقة', 'Asks for consent'] }],
    ['only', '.lz-ai-notice .lz-callout', { name: ['تنبيه فقط', 'Only a notice'], draw: 'AiNoticeOnly' }],
  ],
  AiMark: [
    ['made', '.lz-ai-mark', { name: ['كتبه الذكاء الاصطناعي', 'Made by AI'] }],
    ['checked', '.lz-ai-checked', { name: ['راجعه شخص، وكلمات أخرى', 'Checked by a person, and other words'], draw: 'AiMarkChecked' }],
  ],
  AiAnswer: [
    ['idle', '.lz-ai-button', { name: ['قبل السؤال', 'Before the question'] }],
    ['waiting', '[data-state=waiting] .lz-bone', { name: ['تُجهّز', 'Waiting'], draw: 'AiAnswerWaiting' }],
    ['writing', '[data-state=writing] .lz-ai-text', { name: ['تُكتب', 'Being written'], draw: 'AiAnswerWriting' }],
    ['done', '[data-state=done] .lz-ai-actions', { name: ['اكتملت', 'Done'], draw: 'AiAnswerDone' }],
    ['stopped', '[data-state=stopped]', { name: ['أوقفها القارئ', 'Stopped by the reader'], draw: 'AiAnswerStopped' }],
    ['failed', '[data-state=failed] .lz-callout', { name: ['فشلت', 'Failed'], draw: 'AiAnswerFailed' }],
    ['state=*', '.lz-ai-answer', { name: ['كل الحالات معًا', 'All states together'], draw: 'AiAnswerStates' }],
  ],
  AiButton: [
    ['idle', '.lz-ai-button', { name: ['قبل السؤال', 'Before the question'] }],
    ['running', '.lz-ai-button', { name: ['زر إيقاف أثناء الكتابة', 'A stop button while it writes'], draw: 'AiButtonRunning' }],
    ['menu', '.lz-ai-button [aria-haspopup=menu]', { name: ['مع قائمة، ومقسوم، وأيقونة فقط', 'With a menu, split, and icon only'], draw: 'AiButtonMenus' }],
    ['disabled', '.lz-ai-button button:disabled', { name: ['غير متاح', 'Off'], draw: 'AiButtonOff' }],
    ['state=*', '.lz-ai-button', { name: ['كل حالات الإجابة', 'Every state of an answer'], draw: 'AiButtonStates' }],
  ],
  QuickPrompts: [
    ['ready', '.lz-ai-prompts [aria-haspopup=menu]', { name: ['أسئلة وقائمة', 'Questions and a menu'] }],
    ['running', '.lz-ai-prompts [aria-disabled=true]', { name: ['أثناء الكتابة، مع زر إيقاف', 'While an answer is written, with a stop button'], draw: 'QuickPromptsRunning' }],
    ['disabled', '.lz-ai-prompts [aria-disabled=true]', { name: ['غير متاحة', 'Off'], draw: 'QuickPromptsOff' }],
  ],
  GuidedPrompt: [
    ['ready', '.lz-ai-guided', { name: ['اختيارات', 'Choices'] }],
  ],
  AiVersions: [
    ['several', '.lz-ai-versions', { name: ['نسختان', 'Two versions'] }],
    ['one', '.lz-btn', { name: ['نسخة واحدة', 'One version'], draw: 'AiVersionsOne' }],
    ['running', '.lz-btn[aria-busy=true]', { name: ['نسخة أخرى تُكتب', 'One more is being written'], draw: 'AiVersionsRunning' }],
    ['changed', '.lz-ai-versions', { name: ['نسخة عدّلها شخص، فيأتي سؤال أولًا', 'Changed by a person, so a question comes first'], draw: 'AiVersionsChanged' }],
  ],
  AiWritingAssistant: [
    ['ready', '.lz-ai-writing', { name: ['بجانب حقل نص', 'Beside a text field'] }],
    ['editor', '.lz-ai-writing .lz-rich', { name: ['بجانب المحرر', 'Beside the editor'], draw: 'AiWritingEditor' }],
    ['disabled', '.lz-ai-writing button:disabled', { name: ['غير متاح قبل الموافقة', 'Off before consent'], draw: 'AiWritingOff' }],
  ],
  AiReview: [
    ['open', '.lz-ai-review', { name: ['قبل أي قرار', 'Before any decision'] }],
    ['read-only', '.lz-ai-review', { name: ['للعرض فقط', 'Only shown'], draw: 'AiReviewShown' }],
    ['empty', '.lz-empty', { name: ['لا اقتراحات', 'No suggestions'], draw: 'AiReviewEmpty' }],
  ],
};
