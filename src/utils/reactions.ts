import type {
  ExamId,
  GoalHours,
  ReasonChoice,
  RegaBaseExpression,
  ScreenTimeId,
} from '../types/onboarding';

export interface ReactionSpec {
  initialExpression: RegaBaseExpression;
  finalExpression?: RegaBaseExpression;
  text: string;
}

interface ExamVariant {
  text: string;
  expression: RegaBaseExpression;
}

const EXAM_REACTION_TABLE: Record<ExamId, readonly ExamVariant[]> = {
  class10: [
    { text: 'Boards are a big step.', expression: 'smile' },
    { text: "Let's make these months count.", expression: 'smile' },
    { text: 'One step at a time.', expression: 'smile' },
  ],
  class11: [
    { text: 'Foundation year. Make it count.', expression: 'smile' },
    { text: 'Great time to build habits.', expression: 'smile' },
  ],
  class12: [
    { text: "Last stretch. We've got this.", expression: 'smile' },
    { text: 'Big year ahead.', expression: 'smile' },
  ],
  neet: [
    { text: 'Future doctor in the making.', expression: 'cheering' },
    { text: 'NEET takes real grit.', expression: 'smile' },
    { text: "Long road. I'm with you.", expression: 'smile' },
  ],
  jee: [
    { text: 'Future engineer, I see you.', expression: 'cheering' },
    { text: "JEE is a marathon. We'll pace it.", expression: 'smile' },
    { text: "Let's keep those hours safe.", expression: 'smile' },
  ],
  upsc: [
    { text: "Big dream. Let's protect your hours.", expression: 'smile' },
    { text: "UPSC is a marathon. We'll pace it.", expression: 'smile' },
  ],
  other: [
    { text: "Whatever it is, let's protect your time.", expression: 'smile' },
    { text: "Got it. Let's make it work.", expression: 'smile' },
  ],
};

const lastExamVariantByOption: Partial<Record<ExamId, string>> = {};

export function getExamReaction(examId: ExamId): ReactionSpec {
  const variants = EXAM_REACTION_TABLE[examId];
  const lastText = lastExamVariantByOption[examId];
  const pool = variants.filter((v) => v.text !== lastText);
  const picked = pool[Math.floor(Math.random() * pool.length)] ?? variants[0];
  lastExamVariantByOption[examId] = picked.text;

  return {
    initialExpression: picked.expression,
    text: picked.text,
  };
}

export function getScreenTimeReaction(band: ScreenTimeId): ReactionSpec {
  switch (band) {
    case 'under3':
      return {
        initialExpression: 'cheering',
        text: "Nice, that's already pretty light.",
      };
    case '3to6':
      return {
        initialExpression: 'smile',
        text: 'Okay, we can trim that down.',
      };
    case '6to9':
      return {
        initialExpression: 'hmm',
        finalExpression: 'determined',
        text: "Hmm... let's win some back.",
      };
    case '9to12':
      return {
        initialExpression: 'concerned',
        finalExpression: 'determined',
        text: "That's a lot. I've got you.",
      };
    case '12plus':
      return {
        initialExpression: 'concerned',
        finalExpression: 'determined',
        text: "We'll fix this together.",
      };
  }
}

export function getGoalReaction(hours: GoalHours): ReactionSpec {
  switch (hours) {
    case 2:
      return {
        initialExpression: 'smile',
        text: 'Gentle start.',
      };
    case 4:
      return {
        initialExpression: 'determined',
        text: 'Solid goal.',
      };
    case 6:
    case 8:
      return {
        initialExpression: 'cheering',
        text: 'Ambitious!',
      };
  }
}

export function getReasonReaction(reason: ReasonChoice): ReactionSpec {
  switch (reason) {
    case 'I get distracted too easily':
      return {
        initialExpression: 'determined',
        text: "That's exactly what I'm here for.",
      };
    case 'I want to study more':
      return {
        initialExpression: 'cheering',
        text: "Love that. Let's make room for it.",
      };
    case 'Someone suggested it':
      return {
        initialExpression: 'smile',
        text: "Good call from them. Let's see if I can help.",
      };
    case 'Just exploring':
      return {
        initialExpression: 'smile',
        text: 'Fair. Take a look around.',
      };
  }
}

export function resetReactionHistory(): void {
  (Object.keys(lastExamVariantByOption) as ExamId[]).forEach((key) => {
    delete lastExamVariantByOption[key];
  });
}
