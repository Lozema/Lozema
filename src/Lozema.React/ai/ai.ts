/* What a page needs around a text that AI writes: marks, answers with their states, buttons and ready questions. No part of it speaks to a service:
   the page asks its own server and hands the answer over. A file of its own: `import { AiButton } from '@lozema/react/ai'`. The styles are in `lozema-ai.css`. */
export { AiAnswer, AiMark, AiNotice, type AiAnswerProps, type AiMarkProps, type AiNoticeProps } from './notices';
export { AiButton, type AiButtonProps } from './AiButton';
export { AiVersions, type AiVersionsProps } from './AiVersions';
export { GuidedPrompt, promptItems, QuickPrompts, type GuidedPromptProps, type PromptPart, type PromptValue, type PromptValues, type QuickPrompt, type QuickPromptsProps } from './prompts';
export { textOf, type AiSource, type AiState, type AiVersion } from './answers';
export { useAiAnswer, type AiAnswerControl } from './useAiAnswer';
