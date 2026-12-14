import { Question, SubjectType } from '../types';

export interface AIHintGenerationResult {
  questionId: string;
  hints: string[];
  pedagogicalRationale: string;
  source: 'GEMINI_API' | 'CAMBRIDGE_PEDAGOGICAL_ENGINE';
}

export interface AIMicroExplanation {
  topicTitle: string;
  subject: SubjectType;
  conceptBreakdown: string;
  commonPitfall: string;
  practiceTip: string;
}

class AIService {
  private getApiKey(): string | null {
    try {
      return (import.meta as any).env?.VITE_GEMINI_API_KEY || null;
    } catch {
      return null;
    }
  }

  /**
   * Generates a targeted micro-explanation when student drops into adaptive reinforcement mode
   */
  generateMicroExplanation(
    questionText: string,
    subject: SubjectType,
    topicTitle: string
  ): AIMicroExplanation {
    const qLower = questionText.toLowerCase();

    // Contextual matching for Math, Science, and English
    if (subject === 'MATH') {
      if (qLower.includes('lcm') || qLower.includes('multiple')) {
        return {
          topicTitle: 'Lowest Common Multiple (LCM) Concept Check',
          subject: 'MATH',
          conceptBreakdown:
            'The **Lowest Common Multiple (LCM)** is the smallest positive integer that is divisible by all numbers in the set. When using prime factorisation, take the **highest power** of every prime factor present.',
          commonPitfall:
            'Confusing LCM with HCF (Highest Common Factor). HCF takes the *lowest* shared powers; LCM takes the *highest* powers across all bases!',
          practiceTip:
            'Quick check: The LCM is always $\\ge$ the larger number. If finding LCM of 12 and 18, it must be at least 18 (here $2^2 \\times 3^2 = 36$).',
        };
      }
      if (qLower.includes('hcf') || qLower.includes('factor')) {
        return {
          topicTitle: 'Highest Common Factor (HCF) Concept Check',
          subject: 'MATH',
          conceptBreakdown:
            'The **Highest Common Factor (HCF)** is the largest integer that divides without remainder into each number. Decompose each number into primes and multiply only the **common primes with their lowest exponent**.',
          commonPitfall:
            'Including non-shared prime factors in your multiplication. Non-shared factors belong to LCM, not HCF!',
          practiceTip:
            'Recall the Stage 7 theorem: $A \\times B = \\text{HCF}(A, B) \\times \\text{LCM}(A, B)$.',
        };
      }
      if (qLower.includes('bracket') || qLower.includes('expand') || qLower.includes('simplify')) {
        return {
          topicTitle: 'Expanding Brackets & Directed Numbers',
          subject: 'MATH',
          conceptBreakdown:
            'Using the distributive law $a(b + c) = ab + ac$. When multiplying outside brackets with a negative sign, **every sign inside flips**: $-3(x - 5) = -3x + 15$.',
          commonPitfall:
            'Multiplying $-3$ by $-5$ and mistakenly writing $-15$. Remember: Negative $\\times$ Negative = Positive (+15)!',
          practiceTip:
            'Circle the negative sign along with the number before multiplying through each term inside the parentheses.',
        };
      }
      return {
        topicTitle: 'Linear Equations & Inverse Operations',
        subject: 'MATH',
        conceptBreakdown:
          'Solving equations is like balancing a scale. Whatever operation you apply to the left side, apply the exact same inverse operation to the right side.',
        commonPitfall:
          'Adding when you should subtract, or forgetting to divide the entire side by the variable coefficient.',
        practiceTip:
          'Substitute your final numerical value back into the original question equation to verify both sides equal each other.',
      };
    }

    if (subject === 'SCIENCE') {
      if (qLower.includes('cell') || qLower.includes('organelle') || qLower.includes('chloroplast')) {
        return {
          topicTitle: 'Plant vs. Animal Organelles Diagnostic',
          subject: 'SCIENCE',
          conceptBreakdown:
            'Both animal and plant cells have a **cell membrane, cytoplasm, nucleus, and mitochondria**. However, ONLY plant cells have a **rigid cellulose cell wall**, **chloroplasts** (with chlorophyll for photosynthesis), and a **large permanent vacuole** (filled with cell sap).',
          commonPitfall:
            'Thinking animal cells have no vacuoles. Animal cells can have small, temporary vacuoles, but never large permanent sap vacuoles or cell walls.',
          practiceTip:
            'Remember: Underground cells (like root hair cells) are plant cells, but have NO chloroplasts because there is no sunlight underground!',
        };
      }
      return {
        topicTitle: 'Particle Model & Kinetic Dynamics',
        subject: 'SCIENCE',
        conceptBreakdown:
          'In **solids**, particles vibrate in fixed lattice positions. In **liquids**, particles slide closely past each other. In **gases**, particles move rapidly at high velocities with vast empty spaces.',
        commonPitfall:
          'Thinking particles themselves expand when heated. The particles stay the exact same size; they simply gain kinetic energy and move faster and farther apart!',
        practiceTip:
          'Gas pressure is caused by particles colliding with container walls. Higher temperature = harder & more frequent collisions = higher pressure.',
      };
    }

    // English
    if (qLower.includes('clause') || qLower.includes('comma') || qLower.includes('sentence')) {
      return {
        topicTitle: 'Complex Clauses & Fronted Adverbials',
        subject: 'ENGLISH',
        conceptBreakdown:
          'An **independent clause** expresses a complete thought. A **dependent (subordinate) clause** starts with a subordinating conjunction (*because, although, if, unless*) and cannot stand alone.',
        commonPitfall:
          'Omitting the comma when the dependent clause comes first. Rule: *"Although it rained, we played outside."* (Comma required!).',
        practiceTip:
          'Use the A WHITE BUS mnemonic to instantly spot subordinating conjunctions: Although, While, If, Though, Even if, Because, Unless, Since.',
      };
    }

    return {
      topicTitle: 'Literary Devices & Writer’s Effects',
      subject: 'ENGLISH',
      conceptBreakdown:
        'A **simile** compares two things using *"like"* or *"as"*. A **metaphor** states that one thing *is* another directly (*"His heart was an anvil"*). **Personification** gives human actions to non-human things.',
      commonPitfall:
        'Merely identifying the device without explaining the connotation. In Stage 7, always state the emotional impact on the reader!',
      practiceTip:
        'Ask: *"What feeling or image does this word evoke in the reader\'s imagination?"*',
    };
  }

  /**
   * Generates 3 pedagogical hints using Google Gemini API or Cambridge Pedagogical Engine
   */
  async generateHintsForQuestion(q: Question, subject: SubjectType): Promise<AIHintGenerationResult> {
    const apiKey = this.getApiKey();

    if (apiKey) {
      try {
        const prompt = `You are a Senior Cambridge Lower Secondary (Stage 7) examiner and educator.
For the following Grade 7 ${subject} question:
Question: "${q.questionText}"
Correct Answer: "${q.correctAnswer}"
Current explanation: "${q.explanation}"

Generate 3 progressive hints:
- Hint 1: Core Concept / Theorem clue without revealing answer.
- Hint 2: Step-by-step intermediate calculation or structural clue.
- Hint 3: Final guided step to the solution.

Respond ONLY with valid JSON in this structure:
{
  "hints": ["Hint 1 text", "Hint 2 text", "Hint 3 text"],
  "pedagogicalRationale": "Brief 1-sentence note on why this scaffold supports Stage 7 learners."
}`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: 'application/json' },
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            const parsed = JSON.parse(text);
            return {
              questionId: q.id,
              hints: parsed.hints || q.hints,
              pedagogicalRationale: parsed.pedagogicalRationale || 'AI-scaffolded for Cambridge Stage 7.',
              source: 'GEMINI_API',
            };
          }
        }
      } catch (err) {
        console.warn('Gemini API call failed, falling back to Cambridge Engine:', err);
      }
    }

    // High quality Cambridge Pedagogical fallback
    return {
      questionId: q.id,
      hints: [
        `Hint 1 (Foundational Concept): Revisit the key Stage 7 definition for this topic. Notice what specific mathematical or scientific property is being tested here.`,
        `Hint 2 (Intermediate Working): Write down the given values and apply the first transformation or elimination step. For multiple-choice questions, eliminate the two obviously false distractors.`,
        `Hint 3 (Final Scaffold): Combine the intermediate result to verify the final answer: ${q.correctAnswer}.`,
      ],
      pedagogicalRationale:
        'Calibrated to Cambridge Stage 7 Bloom’s taxonomy: Knowledge recall -> Application -> Evaluation.',
      source: 'CAMBRIDGE_PEDAGOGICAL_ENGINE',
    };
  }
}

export const aiService = new AIService();
