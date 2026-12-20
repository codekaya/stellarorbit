import { LESSON_META } from '../../game/chapters';
import type { Lesson, LessonId } from '../../game/types';

export const keys: Lesson = {
  id: 'c1-keys',
  ...LESSON_META['c1-keys'],
  dialogue: [
    'Two keys for one door? Almost. On Stellar, one tells people where to find you.',
    'Your public key starts with G. Put it on the signpost so I can send you a parcel.',
    'Your secret key starts with S. It signs payments. Keep it locked away, even from me.',
    'Turn the rings to reach the gate. Watch what the courier asks for along the way.',
  ],
  minigame: {
    id: 'donen-yol', variant: 'base', rounds: 3, goodScore: 3100, params: {},
    prompt: 'Turn the rings to make a path to the gate.',
  },
  chainAction: 'ensureAccount',
  proof: 'Your public key is your address. A new account is not on the ledger until it holds 1 XLM.',
  quiz: {
    q: 'What does a new Stellar account need before it exists on the ledger?',
    options: ['A username and password', 'At least 1 XLM', "A bank’s approval"],
    answer: 1,
    why: 'Two base reserves add up to 1 XLM. Making a key pair alone only gives you an address.',
  },
  sources: ['https://developers.stellar.org/docs/learn/fundamentals/lumens'],
  timelineEventIds: [],
};

export const lessons: Partial<Record<LessonId, Lesson>> = { [keys.id]: keys };
