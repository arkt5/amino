import { QuestionBgKey } from '../types/post.types.ts';

/**
 * Question background choices → design-token classes. Full literal class names on
 * purpose (Tailwind can't see dynamically built ones). Only theme tokens —
 * never a stored hex — so the choice survives a theme change.
 */
export const QUESTION_BG_SWATCH: Record<QuestionBgKey, string> = {
  accent: 'bg-accent',
  'badge-blue': 'bg-badge-blue',
  success: 'bg-success',
  gold: 'bg-gold',
  warning: 'bg-warning',
  danger: 'bg-danger',
  elevated: 'bg-elevated',
};

/** Tinted full-page / card wash for a post carrying that background. */
export const QUESTION_BG_WASH: Record<QuestionBgKey, string> = {
  accent: 'bg-accent/20',
  'badge-blue': 'bg-badge-blue/25',
  success: 'bg-success/20',
  gold: 'bg-gold/20',
  warning: 'bg-warning/20',
  danger: 'bg-danger/20',
  elevated: 'bg-elevated',
};
