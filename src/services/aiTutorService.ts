import { ChatMessage, AITutorSession, SubjectType } from '../types';
import { normaliseForSpeech } from './speechNormalizer';
import { offlineSyncService } from './offlineSyncService';

export interface SpeakOptions {
  rate?: number; // 0.75 | 1 | 1.25
  pitch?: number; // 0.8 (lower) | 1 (natural) | 1.2 (higher)
  voiceURI?: string;
  /** Fired with the character index of each spoken word (where the voice supports boundary events). */
  onBoundary?: (charIndex: number) => void;
}

const STORAGE_KEY_AI_TUTOR_SESSIONS = 'cambridge_stage7_ai_tutor_sessions';

class AITutorService {
  private isSpeaking = false;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  /**
   * Generates a Socratic response tailored to Cambridge Lower Secondary Stage 7
   */
  async generateSocraticResponse(
    userMessage: string,
    topicContext?: { title: string; subject: SubjectType },
    conversationHistory: ChatMessage[] = []
  ): Promise<{ responseText: string; suggestedReplies: string[] }> {
    const query = userMessage.toLowerCase();
    const subject = topicContext?.subject || 'MATH';

    // 1. Math: Brackets, Algebra, Equations
    if (query.includes('bracket') || query.includes('expand') || query.includes('distributive') || query.includes('negative')) {
      return {
        responseText: `That's a classic Stage 7 challenge! Let's think about the **distributive law**: $a(b + c) = ab + ac$.

When you multiply across parentheses with a negative number like $-3(2x - 5)$:
1. What is $-3 \\times 2x$?
2. What is the rule when you multiply two negative numbers: $-3 \\times (-5)$?

Give the first term a try—what do you get when you multiply $-3$ by $2x$?`,
        suggestedReplies: [
          'It equals -6x',
          'Is negative times negative positive?',
          'Can you show me a similar example first?',
        ],
      };
    }

    if (query.includes('lcm') || query.includes('lowest common multiple') || query.includes('hcf') || query.includes('factor')) {
      return {
        responseText: `Great question on integers! Let's distinguish between **HCF** and **LCM**:

* **HCF (Highest Common Factor)**: Divides *into* both numbers (it is $\\le$ the smaller number).
* **LCM (Lowest Common Multiple)**: Both numbers divide *into* it (it is $\\ge$ the larger number).

For example, let's look at $12$ and $18$:
* $12 = 2^2 \\times 3$
* $18 = 2 \\times 3^2$

To find the **LCM**, do you know whether we take the **highest** powers of each prime factor, or the lowest?`,
        suggestedReplies: [
          'We take the highest powers!',
          'What is prime factorisation?',
          'Can we find the HCF first?',
        ],
      };
    }

    if (query.includes('solve') || query.includes('equation') || query.includes('=')) {
      return {
        responseText: `In Cambridge Stage 7, think of every linear equation like a **balanced scale**. Whatever mathematical operation you perform on the left side, you must perform on the right side.

Take an equation like $4x + 7 = 31$:
1. To isolate the variable term $4x$, what is the **inverse operation** of $+ 7$?
2. Once you subtract $7$ from both sides, what equation are you left with?

What should our very first step be?`,
        suggestedReplies: [
          'Subtract 7 from both sides',
          'Divide both sides by 4',
          'Why do we do inverse operations?',
        ],
      };
    }

    // 2. Science: Cells, Organelles, Particles
    if (query.includes('cell') || query.includes('plant') || query.includes('animal') || query.includes('vacuole') || query.includes('chloroplast')) {
      return {
        responseText: `Cell biology is one of our core Stage 7 Science units! Let's look at the microscopic architecture.

Both animal and plant cells share:
* **Cell Membrane** (controls entry/exit)
* **Cytoplasm** (where chemical reactions take place)
* **Nucleus** (contains genetic material)
* **Mitochondria** (aerobic respiration / energy)

However, plant cells have **3 unique structures** that animal cells do not have. Can you name at least one of these 3 plant-only organelles?`,
        suggestedReplies: [
          'Cell wall and chloroplasts',
          'Large permanent vacuole',
          'Do root cells have chloroplasts?',
        ],
      };
    }

    if (query.includes('particle') || query.includes('solid') || query.includes('liquid') || query.includes('gas') || query.includes('matter')) {
      return {
        responseText: `Let's visualize the **Particle Model of Matter**:

* In **solids**, particles are tightly packed in regular rows and vibrate in fixed positions.
* In **liquids**, particles are closely packed but can slide over one another.
* In **gases**, particles have huge spaces between them and move rapidly at random.

When we heat a gas inside a sealed balloon, what happens to the **kinetic energy** and **speed** of the particles? How does that change the gas pressure?`,
        suggestedReplies: [
          'Particles move faster and collide harder',
          'Do the particles get bigger when heated?',
          'Why do liquids take the shape of their container?',
        ],
      };
    }

    // 3. English: Clauses, Punctuation, Figures of Speech
    if (query.includes('clause') || query.includes('complex') || query.includes('sentence') || query.includes('comma')) {
      return {
        responseText: `Let's master complex sentence construction! 

A sentence has:
* A **Main (Independent) Clause**: Can stand all by itself as a complete sentence (*"The young detective unlocked the iron door"*).
* A **Subordinate (Dependent) Clause**: Begins with a subordinating conjunction like *although, because, while, if* and cannot stand alone (*"Although the corridor was dark"*).

Notice the Cambridge Stage 7 punctuation rule: If you put the **subordinate clause first**, what punctuation mark must you place right after it?`,
        suggestedReplies: [
          'A comma is required!',
          'What is a fronted adverbial?',
          'Give me an example with "Because"',
        ],
      };
    }

    if (query.includes('metaphor') || query.includes('simile') || query.includes('writer') || query.includes('effect')) {
      return {
        responseText: `In Cambridge Stage 7 English reading comprehension, examiners reward students who explain the **writer's effect**, not just label the technique!

* **Simile**: Compares using *"like"* or *"as"* (*"The storm roared like a caged beast"*).
* **Metaphor**: Directly equates one thing to another (*"The city was a labyrinth of shadows"*).

Instead of just stating *"It is a metaphor"*, ask yourself: **What specific feeling or mental picture does the word "labyrinth" create in the reader's mind?**`,
        suggestedReplies: [
          'It suggests confusion and being trapped',
          'What is the difference with personification?',
          'How do I earn full marks on writer effects?',
        ],
      };
    }

    // Default Cambridge Socratic Response
    return {
      responseText: `I'm here to guide you step-by-step through Cambridge Lower Secondary Stage 7 ${topicContext ? topicContext.title : 'concepts'}!

To help you build strong conceptual understanding:
1. What specific step or question are you working on right now?
2. What have you tried so far, or what part seems confusing?

Feel free to write an equation (like $3x + 5 = 20$) or quote a sentence, and we'll unravel it together!`,
      suggestedReplies: [
        'How do I solve linear equations with brackets?',
        'Can you quiz me on Plant vs. Animal cells?',
        'How do I spot subordinating conjunctions?',
      ],
    };
  }

  /**
   * Text-to-Speech via the browser's Web Speech API.
   * Markdown/KaTeX is first run through the phonetic normaliser so equations
   * and chemical formulas are read naturally. Returns the exact text spoken so
   * callers can render word-by-word (karaoke) highlighting.
   */
  speakText(text: string, onEnd?: () => void, options: SpeakOptions = {}): string | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return null;
    }

    this.stopSpeaking();

    const spoken = normaliseForSpeech(text);
    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.rate = options.rate ?? 1;
    utterance.pitch = options.pitch ?? 1;
    utterance.lang = 'en-GB';

    const voices = window.speechSynthesis.getVoices();
    const chosen =
      (options.voiceURI && voices.find((v) => v.voiceURI === options.voiceURI)) ||
      voices.find((v) => v.lang.startsWith('en') && /Natural|Google|Samantha|Daniel|Serena/.test(v.name)) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (chosen) {
      utterance.voice = chosen;
      utterance.lang = chosen.lang;
    }

    utterance.onboundary = (e: SpeechSynthesisEvent) => {
      if (e.name === 'word' || e.name === undefined) options.onBoundary?.(e.charIndex);
    };
    const finish = () => {
      this.isSpeaking = false;
      this.currentUtterance = null;
      onEnd?.();
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    this.currentUtterance = utterance;
    this.isSpeaking = true;
    window.speechSynthesis.speak(utterance);
    return spoken;
  }

  /** English voices installed in this browser/OS (list may populate asynchronously). */
  getEnglishVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    return window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en'));
  }

  stopSpeaking(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.currentUtterance = null;
    }
  }

  getIsSpeaking(): boolean {
    return this.isSpeaking;
  }

  /**
   * Sessions persistence
   */
  getStoredSessions(studentId: string): AITutorSession[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY_AI_TUTOR_SESSIONS);
      if (!data) return [];
      const all: AITutorSession[] = JSON.parse(data);
      return all.filter((s) => s.studentId === studentId);
    } catch {
      return [];
    }
  }

  saveSession(session: AITutorSession): void {
    try {
      const data = localStorage.getItem(STORAGE_KEY_AI_TUTOR_SESSIONS);
      const all: AITutorSession[] = data ? JSON.parse(data) : [];
      const idx = all.findIndex((s) => s.id === session.id);
      if (idx >= 0) {
        all[idx] = session;
      } else {
        all.unshift(session);
      }
      localStorage.setItem(STORAGE_KEY_AI_TUTOR_SESSIONS, JSON.stringify(all.slice(0, 50)));
    } catch (e) {
      console.warn('Failed to save AI Tutor session:', e);
    }
    // Offline-first copy in IndexedDB so the latest transcript survives reloads offline.
    void offlineSyncService.putCache(`tutor:${session.studentId}:latest`, session);
  }

  /** Latest transcript for a student from IndexedDB (StudyPilotDB). */
  loadLatestSession(studentId: string): Promise<AITutorSession | undefined> {
    return offlineSyncService.getCache<AITutorSession>(`tutor:${studentId}:latest`);
  }
}

export const aiTutorService = new AITutorService();
