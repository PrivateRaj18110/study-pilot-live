import { WeeklyTest } from '../types';

export const weeklyTestsData: WeeklyTest[] = [
  {
    id: 'test-wk-1-math',
    title: 'Cambridge Checkpoint Exam: Mathematics (Integers, Roots & Equations)',
    subject: 'MATH',
    weekNumber: 1,
    totalQuestions: 6,
    timeLimitMinutes: 20,
    isActive: true,
    instructions: 'This timed examination assesses your understanding of prime factorisation, HCF, LCM, powers, square/cube roots, and linear equations. Calculators are NOT permitted for Section A.',
    questions: [
      {
        id: 'q-wt-1-1',
        topicId: 'top-math-1-1',
        type: 'NUMERIC_INPUT',
        questionText: 'Find the **Lowest Common Multiple (LCM)** of $18$ and $24$.',
        correctAnswer: '72',
        acceptedAnswers: ['72'],
        hints: [
          'Prime factorisations: $18 = 2 \\times 3^2$ and $24 = 2^3 \\times 3$.',
          'Take the highest power of each prime factor: $2^3 \\times 3^2$.',
          '$8 \\times 9 = 72$.'
        ],
        explanation: 'Prime factorisation: $18 = 2 \\times 3^2$, $24 = 2^3 \\times 3$. $\\text{LCM} = 2^3 \\times 3^2 = 8 \\times 9 = 72$.',
        difficulty: 'EASY'
      },
      {
        id: 'q-wt-1-2',
        topicId: 'top-math-1-1',
        type: 'NUMERIC_INPUT',
        questionText: 'The Highest Common Factor of $45$ and $75$ is:',
        correctAnswer: '15',
        acceptedAnswers: ['15'],
        hints: [
          'Factors of 45: 1, 3, 5, 9, 15, 45.',
          'Factors of 75: 1, 3, 5, 15, 25, 75.',
          'Highest shared factor is 15.'
        ],
        explanation: '$45 = 3^2 \\times 5$, $75 = 3 \\times 5^2$. $\\text{HCF} = 3^1 \\times 5^1 = 15$.',
        difficulty: 'EASY'
      },
      {
        id: 'q-wt-1-3',
        topicId: 'top-math-1-2',
        type: 'NUMERIC_INPUT',
        questionText: 'Evaluate the expression: $\\sqrt{196} - \\sqrt[3]{27}$',
        correctAnswer: '11',
        acceptedAnswers: ['11'],
        hints: [
          '$\\sqrt{196} = 14$ because $14 \\times 14 = 196$.',
          '$\\sqrt[3]{27} = 3$ because $3 \\times 3 \\times 3 = 27$.',
          '$14 - 3 = 11$.'
        ],
        explanation: '$\\sqrt{196} = 14$ and $\\sqrt[3]{27} = 3$. Result: $14 - 3 = 11$.',
        difficulty: 'MEDIUM'
      },
      {
        id: 'q-wt-1-4',
        topicId: 'top-math-1-2',
        type: 'MCQ',
        questionText: 'Simplify the algebraic power expression: $\\frac{x^9 \\times x^4}{x^5}$',
        options: ['$x^8$', '$x^7$', '$x^{18}$', '$x^{13}$'],
        correctAnswer: '$x^8$',
        hints: [
          'Numerator: $x^9 \\times x^4 = x^{9+4} = x^{13}$.',
          'Divide by $x^5$: $x^{13-5} = x^8$.'
        ],
        explanation: 'Applying index laws: $x^{9+4} / x^5 = x^{13-5} = x^8$.',
        difficulty: 'MEDIUM'
      },
      {
        id: 'q-wt-1-5',
        topicId: 'top-math-2-1',
        type: 'MCQ',
        questionText: 'Expand and simplify: $4(2x - 3) - 3(x - 5)$',
        options: ['$5x + 3$', '$5x - 27$', '$8x + 3$', '$5x - 3$'],
        correctAnswer: '$5x + 3$',
        hints: [
          'Expand $4(2x - 3) = 8x - 12$.',
          'Expand $-3(x - 5) = -3x + 15$. Note the sign change: $(-3) \\times (-5) = +15$!',
          'Collect like terms: $(8x - 3x) + (-12 + 15) = 5x + 3$.'
        ],
        explanation: '$4(2x-3) - 3(x-5) = 8x - 12 - 3x + 15 = 5x + 3$.',
        difficulty: 'CHECKPOINT_CHALLENGE'
      },
      {
        id: 'q-wt-1-6',
        topicId: 'top-math-2-2',
        type: 'NUMERIC_INPUT',
        questionText: 'Solve for $k$: $$3(k + 4) = 2(k + 9)$$',
        correctAnswer: '6',
        acceptedAnswers: ['6', 'k=6'],
        hints: [
          'Expand both sides: $3k + 12 = 2k + 18$.',
          'Subtract $2k$ from both sides: $k + 12 = 18$.',
          'Subtract 12: $k = 6$.'
        ],
        explanation: '$3k + 12 = 2k + 18 \\implies 3k - 2k = 18 - 12 \\implies k = 6$. Verification: $3(10) = 30$ and $2(15) = 30$.',
        difficulty: 'CHECKPOINT_CHALLENGE'
      }
    ]
  },
  {
    id: 'test-wk-2-sci',
    title: 'Cambridge Checkpoint Exam: Science (Cellular Biology & Particle Model)',
    subject: 'SCIENCE',
    weekNumber: 2,
    totalQuestions: 6,
    timeLimitMinutes: 20,
    isActive: true,
    instructions: 'This paper covers plant and animal cell organelles, specialised cells, diffusion, and particle dynamics across solids, liquids, and gases.',
    questions: [
      {
        id: 'q-wt-2-1',
        topicId: 'top-sci-1-1',
        type: 'MCQ',
        questionText: 'Which organelle is responsible for generating energy through aerobic cellular respiration?',
        options: ['Mitochondria', 'Chloroplast', 'Vacuole', 'Ribosome'],
        correctAnswer: 'Mitochondria',
        hints: [
          'Known as the powerhouse of the cell.',
          'Converts glucose and oxygen into ATP energy.',
          'Present in both plant and animal cells.'
        ],
        explanation: 'Mitochondria release energy for cellular activities through aerobic respiration.',
        difficulty: 'EASY'
      },
      {
        id: 'q-wt-2-2',
        topicId: 'top-sci-1-1',
        type: 'MCQ',
        questionText: 'Which three structures are present in a typical plant cell but **absent** from a typical animal cell?',
        options: [
          'Cell wall, chloroplasts, large permanent vacuole',
          'Cell membrane, nucleus, cytoplasm',
          'Mitochondria, cell wall, nucleus',
          'Chloroplasts, nucleus, cytoplasm'
        ],
        correctAnswer: 'Cell wall, chloroplasts, large permanent vacuole',
        hints: [
          'Plants need rigidity, photosynthesis, and sap storage.',
          'Animal cells have cell membranes and small temporary vacuoles only.'
        ],
        explanation: 'Cell wall (cellulose), chloroplasts (photosynthesis), and a large permanent vacuole (cell sap) are unique to plant cells.',
        difficulty: 'MEDIUM'
      },
      {
        id: 'q-wt-2-3',
        topicId: 'top-sci-1-2',
        type: 'FILL_IN_THE_BLANK',
        questionText: 'What protein inside red blood cells binds to oxygen molecules for transport across the circulatory system?',
        correctAnswer: 'haemoglobin',
        acceptedAnswers: ['haemoglobin', 'hemoglobin'],
        hints: [
          'Contains iron atoms that give blood its red pigment.',
          'Starts with "haemo-" or "hemo-".'
        ],
        explanation: 'Haemoglobin is the iron-bearing protein that reversibly binds oxygen in erythrocytes.',
        difficulty: 'MEDIUM'
      },
      {
        id: 'q-wt-2-4',
        topicId: 'top-sci-2-1',
        type: 'MCQ',
        questionText: 'In which state of matter do particles possess the highest kinetic energy and move at high speeds in random directions?',
        options: ['Gas', 'Liquid', 'Solid', 'Crystal'],
        correctAnswer: 'Gas',
        hints: [
          'Particles are far apart with negligible intermolecular attraction.',
          'They expand to fill any closed container.'
        ],
        explanation: 'Gas particles have broken intermolecular forces and possess high kinetic energy.',
        difficulty: 'EASY'
      },
      {
        id: 'q-wt-2-5',
        topicId: 'top-sci-2-2',
        type: 'FILL_IN_THE_BLANK',
        questionText: 'The net movement of particles from an area of higher concentration to lower concentration down a concentration gradient is _______.',
        correctAnswer: 'diffusion',
        acceptedAnswers: ['diffusion'],
        hints: [
          'How scent from a perfume bottle spreads across a room.',
          'Starts with "d-i-f-f-".'
        ],
        explanation: 'Diffusion is the passive net movement of particles caused by random molecular collisions.',
        difficulty: 'EASY'
      },
      {
        id: 'q-wt-2-6',
        topicId: 'top-sci-2-2',
        type: 'MCQ',
        questionText: 'Why does the pressure of a fixed volume of gas increase when its temperature is raised from $20^\\circ\\text{C}$ to $100^\\circ\\text{C}$?',
        options: [
          'Particles move faster and collide with the container walls more frequently and with greater force.',
          'The number of gas particles doubles due to heating.',
          'The gas particles increase in individual physical diameter.',
          'The mass of each gas particle increases with thermal expansion.'
        ],
        correctAnswer: 'Particles move faster and collide with the container walls more frequently and with greater force.',
        hints: [
          'Pressure is force per unit area on the container walls.',
          'Higher temperature = higher average kinetic energy.'
        ],
        explanation: 'Heating imparts kinetic energy; particles strike the walls with higher velocity and frequency, creating greater pressure.',
        difficulty: 'CHECKPOINT_CHALLENGE'
      }
    ]
  },
  {
    id: 'test-wk-3-eng',
    title: 'Cambridge Checkpoint Exam: English (Comprehension & Clause Syntax)',
    subject: 'ENGLISH',
    weekNumber: 3,
    totalQuestions: 6,
    timeLimitMinutes: 20,
    isActive: true,
    instructions: 'This examination assesses factual text analysis, inference, figurative language analysis (writer’s effects), and clause punctuation.',
    questions: [
      {
        id: 'q-wt-3-1',
        topicId: 'top-eng-cp-1-1',
        type: 'MCQ',
        passageText: `The honeybee dance language is one of the most remarkable communication systems in nature. When a foraging worker bee discovers a rich nectar source, she returns to the hive and executes either a "round dance" (for flowers within 50 metres) or a "figure-eight waggle dance" (for more distant sources). The angle of the waggle run relative to gravity communicates the precise direction towards the sun, while the duration of the waggle indicates distance.`,
        questionText: 'According to the text, what does the **angle of the waggle run** communicate to other worker bees?',
        options: [
          'The precise direction of the nectar source relative to the sun',
          'The total volume of nectar available in the meadow',
          'The presence of approaching predatory hornets',
          'The current ambient hive temperature'
        ],
        correctAnswer: 'The precise direction of the nectar source relative to the sun',
        hints: [
          'Scan the text for the word "angle".',
          'Notice: "The angle of the waggle run relative to gravity communicates the precise direction towards the sun."'
        ],
        explanation: 'The passage explicitly states that the angle relative to gravity communicates direction towards the sun.',
        difficulty: 'EASY'
      },
      {
        id: 'q-wt-3-2',
        topicId: 'top-eng-cp-1-2',
        type: 'MCQ',
        questionText: 'Which statement contains a subjective **opinion** rather than an objective fact?',
        options: [
          'The city municipal transit system operates 142 bus routes.',
          'Riding the bus is an utterly miserable experience for all passengers.',
          'Electric buses produce lower tailpipe carbon emissions than diesel buses.',
          'Bus fares were adjusted by 3% in the January budget.'
        ],
        correctAnswer: 'Riding the bus is an utterly miserable experience for all passengers.',
        hints: [
          'Look for emotive value-judgment words like "utterly miserable".',
          'Facts are objectively measurable through records and metrics.'
        ],
        explanation: '"Utterly miserable" is a subjective emotional assessment that cannot be scientifically verified.',
        difficulty: 'EASY'
      },
      {
        id: 'q-wt-3-3',
        topicId: 'top-eng-cp-2-1',
        type: 'MCQ',
        passageText: `The thunder was a ravenous beast snarling over the mountain ridge, rattling every pane of glass in the old cottage.`,
        questionText: 'Which literary device is employed when the writer describes thunder as "a ravenous beast snarling"?',
        options: ['Metaphor', 'Simile', 'Alliteration', 'Hyperbole'],
        correctAnswer: 'Metaphor',
        hints: [
          'Is the comparison made using "like" or "as"? No.',
          'The writer directly states that the thunder *was* a ravenous beast.'
        ],
        explanation: 'A direct comparison without "like" or "as" stating that one entity is another is a metaphor.',
        difficulty: 'MEDIUM'
      },
      {
        id: 'q-wt-3-4',
        topicId: 'top-eng-nel-1-1',
        type: 'FILL_IN_THE_BLANK',
        questionText: 'Convert the adjective "honest" into its proper **abstract noun** form:\n\n*"The diplomat was celebrated across the continent for her unswerving _______."*',
        correctAnswer: 'honesty',
        acceptedAnswers: ['honesty'],
        hints: [
          'Add a suffix to "honest".',
          'Starts with "h-o-n-e-s-t-".'
        ],
        explanation: 'The abstract noun form of "honest" is "honesty".',
        difficulty: 'EASY'
      },
      {
        id: 'q-wt-3-5',
        topicId: 'top-eng-nel-2-1',
        type: 'MCQ',
        questionText: 'Which sentence correctly positions the comma when a **subordinate dependent clause** begins the sentence?',
        options: [
          'Although the sea was churning violently the ferry captain docked safely.',
          'Although the sea was churning violently, the ferry captain docked safely.',
          'The ferry captain docked safely, although the sea was churning violently.',
          'Although, the sea was churning violently the ferry captain docked safely.'
        ],
        correctAnswer: 'Although the sea was churning violently, the ferry captain docked safely.',
        hints: [
          'Subordinate clause: "Although the sea was churning violently".',
          'When placed first, it must be followed immediately by a separating comma.'
        ],
        explanation: 'When a dependent clause opens a sentence, a comma must follow it before the main independent clause.',
        difficulty: 'MEDIUM'
      },
      {
        id: 'q-wt-3-6',
        topicId: 'top-eng-nel-2-2',
        type: 'FILL_IN_THE_BLANK',
        questionText: 'Insert the correctly punctuated possessive form showing that the bicycles belong to **multiple boys**:\n\n*"The _______ bicycles were parked by the fence."*',
        correctAnswer: "boys'",
        acceptedAnswers: ["boys'", "the boys'"],
        hints: [
          'Plural of boy is boys.',
          'For plural nouns ending in -s, place the apostrophe after the s.'
        ],
        explanation: 'For a regular plural noun ending in "s", possession is marked by an apostrophe after the "s" (boys\').',
        difficulty: 'CHECKPOINT_CHALLENGE'
      }
    ]
  }
];
