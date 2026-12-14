import { Book } from '../../types';

export const cambridgeScienceBook: Book = {
  id: 'book-sci-stage7',
  subject: 'SCIENCE',
  title: 'Lower Secondary Science Stage 7',
  authors: ['Peter D. Riley'],
  edition: 'South Asia Edition',
  coverColor: '#6b38fb',
  description: 'Explore the foundations of biology, chemistry, and physics: cellular architecture, specialised adaptations, particle theory, states of matter, and chemical dynamics.',
  chapters: [
    {
      id: 'ch-sci-1',
      bookId: 'book-sci-stage7',
      chapterNumber: 1,
      title: 'Cells, Tissues, and Organs',
      description: 'Discover how living organisms are built from microscopic building blocks, comparing animal and plant cell organelles and investigating specialised cells.',
      topics: [
        {
          id: 'top-sci-1-1',
          chapterId: 'ch-sci-1',
          topicNumber: '1.1',
          title: 'Animal and Plant Cell Structures and Organelles',
          lessonMarkdown: `
# 1.1 Animal & Plant Cells: Structures and Functions

All living organisms are made up of fundamental units called **cells**. While animal and plant cells share many structures, plant cells possess three key additional organelles.

---

### Organelles Common to Both Animal & Plant Cells:

1. **Cell Membrane**: A selectively permeable barrier that controls the entry and exit of substances (such as glucose, water, and mineral ions).
2. **Cytoplasm**: A jelly-like fluid where metabolic and biochemical reactions take place.
3. **Nucleus**: The control centre of the cell; contains genetic material (DNA) that regulates cell division and protein synthesis.
4. **Mitochondria** (*singular: mitochondrion*): The site of **aerobic respiration**, releasing usable chemical energy (ATP) for the cell:
   $$\\text{Glucose} + \\text{Oxygen} \\longrightarrow \\text{Carbon Dioxide} + \\text{Water} + \\text{Energy}$$

---

### Three Organelles Found ONLY in Plant Cells:

| Organelle | Structure | Function |
| :--- | :--- | :--- |
| **Cell Wall** | Rigid outer layer made of **cellulose** | Provides mechanical support, prevents bursting when water enters, maintains shape. |
| **Chloroplasts** | Contain green pigment **chlorophyll** | Absorbs light energy to conduct **photosynthesis**: $$\\text{CO}_2 + \\text{H}_2\\text{O} \\xrightarrow{\\text{light}} \\text{C}_6\\text{H}_{12}\\text{O}_6 + \\text{O}_2$$ |
| **Large Permanent Vacuole** | Fluid-filled space containing **cell sap** | Keeps the plant cell turgid (firm) and stores sugars, mineral salts, and water. |

> **Cambridge Stage 7 Rule**: Animal cells can have small, temporary vacuoles, but *never* a large permanent vacuole or a cellulose cell wall!
`,
          questions: [
            {
              id: 'q-sci-1-1-1',
              topicId: 'top-sci-1-1',
              type: 'MCQ',
              questionText: 'Which organelle is found **only in plant cells** and contains the green pigment chlorophyll for photosynthesis?',
              options: [
                'Mitochondria',
                'Cell membrane',
                'Chloroplast',
                'Nucleus'
              ],
              correctAnswer: 'Chloroplast',
              hints: [
                'Mitochondria, nucleus, and cell membrane are found in both animal and plant cells.',
                'The organelle gives plants their distinctive green coloration.',
                'It starts with "chloro-" and absorbs sunlight.'
              ],
              explanation: 'Chloroplasts contain chlorophyll, which traps sunlight for photosynthesis, and are found exclusively in photosynthetic plant and algae cells.',
              difficulty: 'EASY'
            },
            {
              id: 'q-sci-1-1-2',
              topicId: 'top-sci-1-1',
              type: 'FILL_IN_THE_BLANK',
              questionText: 'What tough structural carbohydrate constitutes the plant cell wall, providing rigidity and support?',
              correctAnswer: 'cellulose',
              acceptedAnswers: ['cellulose', 'cellulouse'],
              hints: [
                'It is an insoluble polymer of glucose.',
                'It starts with "cellu-".',
                'Humans cannot digest it without specific gut enzymes; it forms dietary fibre.'
              ],
              explanation: 'The plant cell wall is composed of strong cellulose microfibrils that provide tensile strength and structural support.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-sci-1-1-3',
              topicId: 'top-sci-1-1',
              type: 'MCQ',
              questionText: 'What is the primary function of the **cell membrane** in both plant and animal cells?',
              options: [
                'To synthesize starch from glucose',
                'To control which substances enter and leave the cell',
                'To store the chromosomes and genetic code',
                'To convert sunlight into chemical energy'
              ],
              correctAnswer: 'To control which substances enter and leave the cell',
              hints: [
                'Think of the cell membrane as a security gatekeeper.',
                'It is partially permeable.',
                'It regulates the transit of nutrients, waste, and ions.'
              ],
              explanation: 'The cell membrane is selectively permeable, regulating the movement of dissolved substances into and out of the cytoplasm.',
              difficulty: 'EASY'
            },
            {
              id: 'q-sci-1-1-4',
              topicId: 'top-sci-1-1',
              type: 'MCQ',
              questionText: 'A Stage 7 student observes a cell under a light microscope and identifies a nucleus, cell membrane, cytoplasm, and mitochondria, but **no cell wall** and **no chloroplasts**. What type of cell is this?',
              options: [
                'Palisade mesophyll cell',
                'Human cheek epithelial cell',
                'Root hair cell',
                'Onion epidermal cell'
              ],
              correctAnswer: 'Human cheek epithelial cell',
              hints: [
                'Which of the options is from an animal rather than a plant?',
                'Palisade, root hair, and onion cells are all plant cells with cell walls.',
                'A cheek cell is an animal cell, which lacks a cell wall and chloroplasts.'
              ],
              explanation: 'Because the cell possesses a nucleus and mitochondria but lacks a cell wall and chloroplasts, it is an animal cell, specifically a human cheek cell.',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        },
        {
          id: 'top-sci-1-2',
          chapterId: 'ch-sci-1',
          topicNumber: '1.2',
          title: 'Specialised Cells (Red Blood Cells, Ciliated Epithelial, Root Hair, Nerve Cells)',
          lessonMarkdown: `
# 1.2 Specialised Cells and Their Adaptations

Multicellular organisms are composed of **specialised cells** whose structures have adapted to carry out specific physiological functions efficiently.

---

### Key Specialised Cells in Stage 7:

1. **Red Blood Cell (Erythrocyte)**:
   - **Function**: Transports oxygen from lungs to respiring body tissues.
   - **Adaptations**:
     - **Biconcave disc shape**: Increases surface area-to-volume ratio for rapid oxygen diffusion.
     - **No nucleus**: Allows more space to be packed with **haemoglobin** (iron-rich oxygen carrier).

2. **Ciliated Epithelial Cell**:
   - **Function**: Sweeps mucus trapped with dust and bacteria away from airways (trachea and bronchi).
   - **Adaptations**: Hair-like microscopic projections called **cilia** that beat in a coordinated wave.

3. **Root Hair Cell**:
   - **Function**: Absorbs water and dissolved mineral ions from soil.
   - **Adaptations**:
     - Long, thin extension (*hair*) providing a **massive surface area**.
     - Thin cell wall for shorter diffusion distance.
     - **No chloroplasts** (underground, so no sunlight for photosynthesis).

4. **Nerve Cell (Neurone)**:
   - **Function**: Transmits rapid electrical impulses across the nervous system.
   - **Adaptations**: Long axon insulated with a myelin sheath; branched dendrites to connect with adjacent neurones.
`,
          questions: [
            {
              id: 'q-sci-1-2-1',
              topicId: 'top-sci-1-2',
              type: 'MCQ',
              questionText: 'Why do mature human **red blood cells** lack a nucleus?',
              options: [
                'To make them heavier so they flow faster',
                'To create more internal space for carrying haemoglobin and oxygen',
                'To prevent them from undergoing aerobic respiration',
                'Because animal cells do not normally have nuclei'
              ],
              correctAnswer: 'To create more internal space for carrying haemoglobin and oxygen',
              hints: [
                'Oxygen binds to haemoglobin inside the cell.',
                'Removing the large nucleus maximizes internal capacity.',
                'More space allows more haemoglobin molecules per cell.'
              ],
              explanation: 'Lacking a nucleus provides extra volume for millions of haemoglobin molecules, maximizing the oxygen-carrying capacity of each red blood cell.',
              difficulty: 'EASY'
            },
            {
              id: 'q-sci-1-2-2',
              topicId: 'top-sci-1-2',
              type: 'FILL_IN_THE_BLANK',
              questionText: 'The tiny hair-like projections on epithelial cells lining the respiratory tract that beat in waves to clear mucus are called _______.',
              correctAnswer: 'cilia',
              acceptedAnswers: ['cilia', 'cilium'],
              hints: [
                'The singular form is cilium; plural is...',
                'Starts with "c-i-l-i-".',
                'Found on ciliated epithelial cells.'
              ],
              explanation: 'Cilia are microscopic, hair-like extensions that beat rhythmically to sweep mucus and trapped pathogens out of the respiratory tract.',
              difficulty: 'EASY'
            },
            {
              id: 'q-sci-1-2-3',
              topicId: 'top-sci-1-2',
              type: 'MCQ',
              questionText: 'Why do **root hair cells** in plants contain **no chloroplasts**?',
              options: [
                'Because they do not need energy',
                'Because they are located underground where there is no sunlight for photosynthesis',
                'Because chloroplasts would block the absorption of water',
                'Because root cells have no cytoplasm'
              ],
              correctAnswer: 'Because they are located underground where there is no sunlight for photosynthesis',
              hints: [
                'Where are roots located on a plant?',
                'Chloroplasts require light energy to conduct photosynthesis.',
                'Underground cells cannot receive sunlight, making chloroplasts unnecessary.'
              ],
              explanation: 'Root hair cells are located underground in the dark soil, so photosynthesis cannot take place; having chloroplasts would be an inefficient use of cellular resources.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-sci-1-2-4',
              topicId: 'top-sci-1-2',
              type: 'MCQ',
              questionText: 'What is the correct hierarchical order of biological organization from simplest to most complex?',
              options: [
                'Cell $\\rightarrow$ Tissue $\\rightarrow$ Organ $\\rightarrow$ Organ System $\\rightarrow$ Organism',
                'Tissue $\\rightarrow$ Cell $\\rightarrow$ Organ $\\rightarrow$ Organism $\\rightarrow$ Organ System',
                'Organ $\\rightarrow$ Tissue $\\rightarrow$ Cell $\\rightarrow$ Organ System $\\rightarrow$ Organism',
                'Cell $\\rightarrow$ Organ $\\rightarrow$ Tissue $\\rightarrow$ Organ System $\\rightarrow$ Organism'
              ],
              correctAnswer: 'Cell $\\rightarrow$ Tissue $\\rightarrow$ Organ $\\rightarrow$ Organ System $\\rightarrow$ Organism',
              hints: [
                'Cells are the basic microscopic building blocks.',
                'A group of similar cells working together forms a tissue.',
                'Different tissues form an organ (e.g. stomach, heart), which form organ systems.'
              ],
              explanation: 'The biological hierarchy is: Cell (e.g. muscle cell) $\\rightarrow$ Tissue (muscle tissue) $\\rightarrow$ Organ (heart) $\\rightarrow$ Organ System (circulatory system) $\\rightarrow$ Organism (human).',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        }
      ]
    },
    {
      id: 'ch-sci-2',
      bookId: 'book-sci-stage7',
      chapterNumber: 2,
      title: 'The Particle Theory of Matter & States of Matter',
      description: 'Investigate how particle arrangement, kinetic energy, inter-particle forces, diffusion, and pressure explain solids, liquids, and gases.',
      topics: [
        {
          id: 'top-sci-2-1',
          chapterId: 'ch-sci-2',
          topicNumber: '2.1',
          title: 'Particle Arrangement and Movement in Solids, Liquids, and Gases',
          lessonMarkdown: `
# 2.1 The Particle Model of Matter

The **Particle Theory** states that all matter is made of minute, constantly moving particles. The physical state of a substance (solid, liquid, or gas) depends on the arrangement and energy of these particles.

---

### The Three States of Matter:

| Property | **Solid** | **Liquid** | **Gas** |
| :--- | :--- | :--- | :--- |
| **Arrangement** | Regular repeating lattice; tightly packed together. | Random arrangement; close together but with small gaps. | Completely random; very far apart with large empty spaces. |
| **Movement** | Vibrate about fixed positions only. | Flow and slide past one another smoothly. | Move rapidly in random directions in straight lines until colliding. |
| **Forces** | Very strong forces of attraction. | Moderate forces of attraction. | Extremely weak / negligible forces. |
| **Shape & Volume** | Fixed shape and fixed volume; cannot be compressed. | Takes shape of container; fixed volume; virtually incompressible. | Fills entire container; no fixed shape or volume; easily compressed. |

---

### Why Can Gases Be Compressed?
Because gas particles are separated by vast distances of empty space. Applying pressure forces these particles closer together, reducing the volume. In contrast, solid and liquid particles are already touching, so they cannot be compressed.
`,
          questions: [
            {
              id: 'q-sci-2-1-1',
              topicId: 'top-sci-2-1',
              type: 'MCQ',
              questionText: 'In which state of matter are the particles tightly packed in a regular, ordered pattern and only vibrate about fixed positions?',
              options: [
                'Gas',
                'Liquid',
                'Solid',
                'Plasma'
              ],
              correctAnswer: 'Solid',
              hints: [
                'In gases, particles are far apart and move rapidly.',
                'In liquids, particles slide past one another randomly.',
                'In solids, strong bonds lock particles into a fixed crystalline lattice.'
              ],
              explanation: 'In solids, strong intermolecular bonds keep the particles in a fixed, regular lattice structure where they can only vibrate.',
              difficulty: 'EASY'
            },
            {
              id: 'q-sci-2-1-2',
              topicId: 'top-sci-2-1',
              type: 'MCQ',
              questionText: 'Why can a gas be easily compressed into a smaller volume, whereas a solid cannot?',
              options: [
                'Gas particles are softer than solid particles.',
                'There are large spaces of empty void between gas particles.',
                'Gas particles shrink in size when squashed.',
                'Gas particles have no mass.'
              ],
              correctAnswer: 'There are large spaces of empty void between gas particles.',
              hints: [
                'The particles themselves never change size or squash.',
                'Consider the distance between the particles.',
                'Gas particles are far apart, so there is room to push them closer.'
              ],
              explanation: 'In a gas, most of the volume is empty space between widely separated particles. Compressing a gas pushes the particles closer together into that empty space.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-sci-2-1-3',
              topicId: 'top-sci-2-1',
              type: 'FILL_IN_THE_BLANK',
              questionText: 'The process in which a liquid changes into a gas throughout the entire bulk of the liquid at a specific constant temperature is called _______.',
              correctAnswer: 'boiling',
              acceptedAnswers: ['boiling', 'vaporization', 'vaporisation'],
              hints: [
                'Water does this at 100°C.',
                'Unlike evaporation (which occurs only at the surface), this happens throughout the whole liquid.',
                'Starts with "b-o-i-l-".'
              ],
              explanation: 'Boiling occurs throughout the entire body of the liquid at its specific boiling point, forming bubbles of vapour.',
              difficulty: 'EASY'
            },
            {
              id: 'q-sci-2-1-4',
              topicId: 'top-sci-2-1',
              type: 'MCQ',
              questionText: 'What happens to the particles of a substance when it is heated from $20^\\circ\\text{C}$ to $80^\\circ\\text{C}$ while remaining in the liquid state?',
              options: [
                'The particles expand and increase in individual mass.',
                'The particles gain kinetic energy and move more rapidly past one another.',
                'The particles bond tightly and stop moving.',
                'The particles split into individual protons.'
              ],
              correctAnswer: 'The particles gain kinetic energy and move more rapidly past one another.',
              hints: [
                'Thermal energy supplied increases the kinetic energy of the particles.',
                'The particles themselves do not grow or change mass.',
                'They vibrate and slide with greater speed.'
              ],
              explanation: 'Heating transfers thermal energy into kinetic energy, causing the liquid particles to vibrate and slide past one another at higher velocities.',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        },
        {
          id: 'top-sci-2-2',
          chapterId: 'ch-sci-2',
          topicNumber: '2.2',
          title: 'Changes of State, Diffusion, and Gas Pressure Explanation',
          lessonMarkdown: `
# 2.2 Changes of State, Diffusion, and Gas Pressure

Using the particle theory, we can explain physical phenomena including phase changes, diffusion rates, and gas pressure.

---

### 1. Changes of State:
- **Melting**: Solid $\\rightarrow$ Liquid (particles gain kinetic energy and overcome rigid lattice bonds).
- **Freezing**: Liquid $\\rightarrow$ Solid (particles lose energy, attractive forces lock them into position).
- **Evaporation / Boiling**: Liquid $\\rightarrow$ Gas.
- **Condensation**: Gas $\\rightarrow$ Liquid.
- **Sublimation**: Solid $\\rightarrow$ Gas directly without melting (e.g. dry ice $\\text{CO}_2$ or iodine crystals).
- **Deposition**: Gas $\\rightarrow$ Solid directly.

---

### 2. Diffusion:
**Diffusion** is the net movement of particles from a region of **higher concentration** to a region of **lower concentration**, down a concentration gradient, as a result of their random Brownian motion.
- *Rate of diffusion increases when*:
  - **Temperature is higher** (particles have greater kinetic energy).
  - **Particle mass is lower** (lighter molecules diffuse faster, e.g. $\\text{NH}_3$ gas diffuses faster than $\\text{HCl}$ gas).

---

### 3. Gas Pressure:
Gas pressure is caused by the **collisions of gas particles against the walls of their container**.
- Increasing temperature $\\implies$ particles move faster and hit walls more frequently and with greater force $\\implies$ **higher pressure**.
- Decreasing container volume $\\implies$ particles are closer together, colliding more frequently $\\implies$ **higher pressure**.
`,
          questions: [
            {
              id: 'q-sci-2-2-1',
              topicId: 'top-sci-2-2',
              type: 'MCQ',
              questionText: 'What term describes the direct phase change from a **solid directly into a gas** without becoming a liquid?',
              options: [
                'Evaporation',
                'Condensation',
                'Sublimation',
                'Deposition'
              ],
              correctAnswer: 'Sublimation',
              hints: [
                'Think of solid dry ice changing directly into carbon dioxide gas.',
                'It starts with "sub-".',
                'Sublimation bypasses the liquid phase completely.'
              ],
              explanation: 'Sublimation is the transition of a substance directly from the solid to the gas state without passing through the liquid state.',
              difficulty: 'EASY'
            },
            {
              id: 'q-sci-2-2-2',
              topicId: 'top-sci-2-2',
              type: 'MCQ',
              questionText: 'When a drop of purple potassium manganate(VII) crystal is placed in a beaker of water, the purple colour slowly spreads throughout the beaker even without stirring. What is this process called?',
              options: [
                'Filtration',
                'Diffusion',
                'Neutralisation',
                'Centrifugation'
              ],
              correctAnswer: 'Diffusion',
              hints: [
                'Particles move randomly from higher to lower concentration.',
                'The random collisions with water molecules spread the solute evenly.',
                'This fundamental transport process is diffusion.'
              ],
              explanation: 'Diffusion is the net movement of particles from an area of higher concentration to lower concentration due to random motion.',
              difficulty: 'EASY'
            },
            {
              id: 'q-sci-2-2-3',
              topicId: 'top-sci-2-2',
              type: 'FILL_IN_THE_BLANK',
              questionText: 'Gas pressure inside a sealed bicycle tyre is created when gas particles continuously _______ against the inner walls of the tyre.',
              correctAnswer: 'collide',
              acceptedAnswers: ['collide', 'collision', 'hit', 'strike'],
              hints: [
                'Think of billions of tiny particle impacts per second.',
                'Starts with "c-o-l-l-".',
                'Each impact exerts a tiny force.'
              ],
              explanation: 'Gas pressure is exerted when gas particles continuously collide with and exert force against the boundary walls of their container.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-sci-2-2-4',
              topicId: 'top-sci-2-2',
              type: 'MCQ',
              questionText: 'A flask containing gas is heated over a Bunsen burner. Why does the pressure inside the sealed flask increase?',
              options: [
                'More gas particles are created by the heat.',
                'The particles gain kinetic energy, moving faster and colliding more frequently and forcefully with the walls.',
                'The particles expand in diameter, taking up more space.',
                'The mass of each individual gas particle increases.'
              ],
              correctAnswer: 'The particles gain kinetic energy, moving faster and colliding more frequently and forcefully with the walls.',
              hints: [
                'The number of particles and particle mass remain constant.',
                'Heating increases the speed (kinetic energy) of particles.',
                'Faster particles strike the walls harder and more often.'
              ],
              explanation: 'Higher temperature provides kinetic energy, causing particles to collide with the walls of the flask with greater velocity and frequency, exerting higher pressure.',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        }
      ]
    }
  ]
};
