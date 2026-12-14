import { Book } from '../../types';

export const englishCheckpointBook: Book = {
  id: 'book-eng-checkpoint-7',
  subject: 'ENGLISH',
  title: 'Cambridge Checkpoint English Stage 7',
  authors: ['John Reynolds'],
  edition: 'South Asia Edition',
  coverColor: '#0b2149',
  description: 'Master reading comprehension, factual analysis, writer’s techniques, and creative narrative skills tailored to the Cambridge Lower Secondary English curriculum.',
  chapters: [
    {
      id: 'ch-eng-cp-1',
      bookId: 'book-eng-checkpoint-7',
      chapterNumber: 1,
      title: 'Factual Writing & Reading Comprehension',
      description: 'Develop essential skills in skimming, scanning, distinguishing objective fact from subjective opinion, and identifying authorial intent in non-fiction texts.',
      topics: [
        {
          id: 'top-eng-cp-1-1',
          chapterId: 'ch-eng-cp-1',
          topicNumber: '1.1',
          title: 'Identifying Main Ideas & Skimming/Scanning in Informative Texts',
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder or educational embed
          lessonMarkdown: `
# 1.1 Identifying Main Ideas & Skimming and Scanning

In Cambridge Lower Secondary Stage 7, you will encounter a wide variety of non-fiction texts, including encyclopaedia entries, news reports, travel brochures, and scientific articles. Being able to extract key information quickly is an essential reading skill.

---

### Key Definitions:

- **Skimming**: Reading quickly over a text to grasp the **general overview** or *gist*. You pay close attention to headings, subheadings, the first and last sentences of paragraphs, and bullet points.
- **Scanning**: Searching rapidly through a text for **specific facts, figures, names, or keywords** (such as a date, a percentage, or a scientific term) without reading every word.
- **Main Idea**: The central point or core message the writer wants to communicate in a paragraph or passage.
- **Supporting Details**: Specific facts, statistics, examples, or quotes that develop and prove the main idea.

---

### Cambridge Stage 7 Reading Strategy: The P.E.E. Framework
When explaining how a writer presents factual information, use:
1. **Point**: What is the key claim or main idea?
2. **Evidence**: Quote directly from the text (e.g., *"According to the 2023 survey..."*).
3. **Explanation**: Clarify how the evidence supports the point in your own words.

> **Examiner Tip**: Do not confuse a *supporting detail* with the *main idea*. Ask yourself: *"If I could only tell my friend one sentence about this whole paragraph, what would it be?"*
`,
          questions: [
            {
              id: 'q-eng-cp-1-1-1',
              topicId: 'top-eng-cp-1-1',
              type: 'MCQ',
              passageText: `The Mariana Trench in the western Pacific Ocean is the deepest oceanic trench on Earth. Reaching a maximum known depth of approximately 10,984 metres (36,037 ft) at Challenger Deep, it plunges farther below sea level than Mount Everest towers above it. Despite the extreme hydrostatic pressure—over 1,000 times atmospheric pressure at sea level—and perpetual freezing darkness, scientists have discovered thriving ecosystems composed of xenophyophores, amphipods, and specialised snailfish.`,
              questionText: 'What is the **primary main idea** of this passage?',
              options: [
                'Mount Everest is higher than any other mountain on land.',
                'The Mariana Trench is an extraordinarily deep trench hosting life despite extreme conditions.',
                'Challenger Deep is populated exclusively by large predatory fish.',
                'Hydrostatic pressure prevents all biological organisms from surviving underwater.'
              ],
              correctAnswer: 'The Mariana Trench is an extraordinarily deep trench hosting life despite extreme conditions.',
              hints: [
                'Look at what the first and final sentences emphasize together.',
                'Notice how the passage contrasts the immense depth/pressure with the discovery of surviving life forms.',
                'The main idea must summarize the entire paragraph, not just one comparison with Mount Everest.'
              ],
              explanation: 'The paragraph introduces the Mariana Trench as Earth’s deepest point and highlights that contrary to expectations, unique ecosystems flourish despite the hostile pressure and darkness.',
              difficulty: 'EASY'
            },
            {
              id: 'q-eng-cp-1-1-2',
              topicId: 'top-eng-cp-1-1',
              type: 'NUMERIC_INPUT',
              passageText: `The Arctic Tern undertakes the longest migration of any known animal. Each year, it travels from its breeding grounds in the Arctic circle to the Antarctic ice pack and back again. On average, an individual Arctic Tern flies approximately 71,000 kilometres annually, with some tracked birds recording journeys exceeding 90,000 kilometres over their 30-year lifespans.`,
              questionText: 'According to the passage, what is the **average distance** in kilometres that an individual Arctic Tern flies annually? (Enter numerical digits only)',
              correctAnswer: '71000',
              acceptedAnswers: ['71,000', '71000 km', '71,000 km'],
              hints: [
                'Scan the text specifically for the word "average" or "annually".',
                'Locate the number right before the word "kilometres".',
                'The text mentions: "On average, an individual Arctic Tern flies approximately 71,000 kilometres annually."'
              ],
              explanation: 'Scanning the text for the keyword "average" leads directly to the figure 71,000 kilometres.',
              difficulty: 'EASY'
            },
            {
              id: 'q-eng-cp-1-1-3',
              topicId: 'top-eng-cp-1-1',
              type: 'FILL_IN_THE_BLANK',
              passageText: `To find the arrival time of a train on a schedule, a commuter glances down the column of city names until locating their destination, ignoring all other departures. This technique is known as scanning.`,
              questionText: 'The reading technique used when searching a text specifically for a single keyword, date, or name is known as _______.',
              correctAnswer: 'scanning',
              acceptedAnswers: ['scan', 'scanning'],
              hints: [
                'This technique is different from skimming, which looks for the overall gist.',
                'Think of how a barcode reader looks for one specific code.',
                'The term starts with the letter "s" and ends in "-ing".'
              ],
              explanation: 'Scanning is the reading technique where you sweep your eyes across text searching solely for a specific item of data or keyword.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-eng-cp-1-1-4',
              topicId: 'top-eng-cp-1-1',
              type: 'MCQ',
              passageText: `Renewable energy technologies such as solar photovoltaics and wind turbines have seen manufacturing costs drop by over 80% since 2010. Consequently, electricity produced from solar farms is now cheaper in many parts of the world than electricity generated by burning coal or gas. However, intermittent generation remains a technical challenge, requiring heavy investment in grid-scale battery storage.`,
              questionText: 'Which statement represents a **supporting detail** rather than the central idea?',
              options: [
                'Renewable energy has transformed global electricity generation.',
                'Solar photovoltaic manufacturing costs dropped by over 80% since 2010.',
                'Renewable sources are universally dependable with no technical limitations.',
                'Coal and gas are the only viable sources of energy worldwide.'
              ],
              correctAnswer: 'Solar photovoltaic manufacturing costs dropped by over 80% since 2010.',
              hints: [
                'A supporting detail provides a concrete statistic, number, or specific example that backs up a broader point.',
                'Look for the specific statistic from the first sentence.',
                'The 80% cost reduction is the specific evidence supporting the main claim that renewables have become cheaper.'
              ],
              explanation: 'The statistic "dropped by over 80% since 2010" is a specific quantitative piece of evidence (supporting detail) illustrating the broader claim that renewables are now economically competitive.',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        },
        {
          id: 'top-eng-cp-1-2',
          chapterId: 'ch-eng-cp-1',
          topicNumber: '1.2',
          title: "Fact vs. Opinion and Author's Bias in News Reports",
          lessonMarkdown: `
# 1.2 Fact vs. Opinion and Detecting Authorial Bias

In non-fiction and journalistic writing, distinguishing objective facts from personal opinions is a critical critical-thinking milestone for Cambridge Stage 7 students.

---

### Understanding the Differences:

| Feature | **Fact** | **Opinion** |
| :--- | :--- | :--- |
| **Verification** | Can be proven true or false using objective evidence, measurements, records, or scientific data. | Based on personal beliefs, values, interpretations, or feelings; cannot be objectively measured. |
| **Language Markers** | *"According to government records..."*, *"Water boils at 100°C"*, numbers, dates. | *"In my view..."*, emotive adjectives (*disastrous*, *magnificent*, *unbearable*), modal verbs (*should*, *ought to*). |
| **Consensus** | Universal among observers looking at empirical evidence. | Varies widely from person to person. |

---

### Detecting Bias in Texts:
**Bias** occurs when a writer favours one particular side of an argument unfairly. Writers create bias through:
1. **Loaded Words**: Choosing emotive vocabulary (e.g., calling a group of protesters *"a reckless mob"* vs. *"concerned citizens"*).
2. **Selective Reporting**: Omitting facts that contradict their stance while highlighting favourable statistics.
3. **Generalisations**: Making sweeping claims without providing verified evidence (e.g., *"Everyone knows that teenagers are lazy"*).

> **Cambridge Checkpoint Tip**: When an exam question asks: *"How does the writer influence the reader's view?"*, identify the **emotive adjectives** and explain their psychological impact on the reader.
`,
          questions: [
            {
              id: 'q-eng-cp-1-2-1',
              topicId: 'top-eng-cp-1-2',
              type: 'MCQ',
              questionText: 'Which of the following sentences represents an **objective fact**?',
              options: [
                'The new library is the most magnificent building ever constructed in our town.',
                'The municipal library contains over 45,000 catalogued volumes.',
                'Everyone ought to visit the library at least twice every week.',
                'Reading physical books is infinitely superior to reading digital screens.'
              ],
              correctAnswer: 'The municipal library contains over 45,000 catalogued volumes.',
              hints: [
                'Ask yourself: Which statement can be verified by a concrete count or record?',
                'Words like "most magnificent", "ought to", and "infinitely superior" express personal judgments.',
                'The number of catalogued volumes is verifiable through inventory records.'
              ],
              explanation: 'A count of 45,000 catalogued volumes can be verified empirically with library records, making it an objective fact.',
              difficulty: 'EASY'
            },
            {
              id: 'q-eng-cp-1-2-2',
              topicId: 'top-eng-cp-1-2',
              type: 'MCQ',
              passageText: `The mayor delivered a catastrophic speech yesterday, demonstrating shocking incompetence in handling municipal tax policy. While revenues increased by 4%, citizens were left appalled by the uninspired presentation.`,
              questionText: 'Which word in the passage is a **loaded, emotive adjective** indicating the writer’s negative bias?',
              options: [
                'municipal',
                'yesterday',
                'catastrophic',
                'revenues'
              ],
              correctAnswer: 'catastrophic',
              hints: [
                'Look for words expressing strong emotional judgment rather than neutral description.',
                '"Municipal", "yesterday", and "revenues" are neutral factual terms.',
                '"Catastrophic" exaggerates the negative outcome to influence the reader.'
              ],
              explanation: '"Catastrophic" is a heavily loaded emotive adjective used by the writer to evoke strong disapproval and steer the reader’s perception.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-eng-cp-1-2-3',
              topicId: 'top-eng-cp-1-2',
              type: 'FILL_IN_THE_BLANK',
              questionText: 'When a writer deliberately presents only one side of an argument and uses emotive language to influence the reader, the text exhibits authorial _______.',
              correctAnswer: 'bias',
              acceptedAnswers: ['bias', 'biases', 'partiality'],
              hints: [
                'The word has four letters.',
                'It starts with "b" and ends with "s".',
                'It means the opposite of neutrality or objectivity.'
              ],
              explanation: 'Bias is the tendency to lean toward or against a particular perspective, preventing neutral, balanced reporting.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-eng-cp-1-2-4',
              topicId: 'top-eng-cp-1-2',
              type: 'MCQ',
              passageText: `Report A: "The city council approved a 5% budget increase for park maintenance, which will fund additional gardeners and tree pruning."
Report B: "The spendthrift city council has recklessly squandered taxpayer treasure on unnecessary greenery."`,
              questionText: 'How does Report B achieve its persuasive purpose compared to Report A?',
              options: [
                'Report B provides more precise financial percentages and data.',
                'Report B employs derogatory terms like "spendthrift" and "squandered" to induce moral outrage.',
                'Report B remains detached, formal, and strictly objective.',
                'Report B quotes official city council transcripts verbatim.'
              ],
              correctAnswer: 'Report B employs derogatory terms like "spendthrift" and "squandered" to induce moral outrage.',
              hints: [
                'Compare the vocabulary between Report A and Report B.',
                'Notice words like "spendthrift" (wasteful spender) and "squandered" (thrown away carelessly).',
                'These loaded words deliberately generate resentment toward the council.'
              ],
              explanation: 'Report B uses highly charged derogatory rhetoric ("spendthrift", "squandered", "treasure") to provoke indignation in the reader, while Report A reports the matter neutrally.',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        }
      ]
    },
    {
      id: 'ch-eng-cp-2',
      bookId: 'book-eng-checkpoint-7',
      chapterNumber: 2,
      title: "Descriptive & Narrative Writing (Writer's Effects)",
      description: 'Explore sensory imagery, figurative devices (metaphor, simile, personification), mood creation, and character development in literary storytelling.',
      topics: [
        {
          id: 'top-eng-cp-2-1',
          chapterId: 'ch-eng-cp-2',
          topicNumber: '2.1',
          title: 'Sensory Imagery & Figurative Language (Similes, Metaphors, Personification)',
          lessonMarkdown: `
# 2.1 Sensory Imagery & Figurative Devices

Skilled writers paint pictures in the reader's imagination by engaging the **five physical senses** and deploying **figurative language**.

---

### The Five Sensory Categories:
1. **Visual (Sight)**: Colours, shapes, lighting (*"The jagged silhouette cast long, violet shadows across the cobbles."*)
2. **Auditory (Sound)**: Pitch, volume, rhythm (*"A sharp, metallic clatter broke the eerie hush."*)
3. **Tactile (Touch/Texture)**: Temperature, roughness, moisture (*"The damp, coarse burlap chafed against his wrists."*)
4. **Olfactory (Smell)**: Pungent aromas, sweetness (*"The pungent tang of woodsmoke and burnt pine drifted on the breeze."*)
5. **Gustatory (Taste)**: Sour, bitter, salty, savoury (*"The sour sharpness of unripened plums made his jaw ache."*)

---

### Figurative Language Reference:

- **Simile**: A direct comparison between two distinct things using **"like"** or **"as"**.
  *Example*: *"The ancient oak stood as unyielding as a fortress wall."*
- **Metaphor**: Stating that one thing **is** another thing to highlight shared characteristics without "like" or "as".
  *Example*: *"Her mind was a whirlwind of anxieties."*
- **Personification**: Giving human emotions, intentions, or actions to non-human objects, animals, or natural phenomena.
  *Example*: *"The hungry flames swallowed the dry timber."*
- **Onomatopoeia**: Words whose sound mimics their meaning (*"buzz"*, *"crackle"*, *"hiss"*).

---

### Cambridge Stage 7 Exam Focus: Writer's Effect
When an exam asks: *"Explain what the phrase 'the wind shrieked through the broken eaves' suggests about the setting"*:
- Identify the device: **Personification**.
- Explain the connotation: Suggests violence, distress, and danger, evoking a frightening, desolate atmosphere for the reader.
`,
          questions: [
            {
              id: 'q-eng-cp-2-1-1',
              topicId: 'top-eng-cp-2-1',
              type: 'MCQ',
              passageText: `The abandoned manor stood at the summit of the hill. Around its crumbling stone pillars, the wind whispered mournfully through the weeping willows, while the rusty wrought-iron gate groaned under every gust.`,
              questionText: 'Which literary device is prominently used when the wind "whispered mournfully" and the gate "groaned"?',
              options: [
                'Hyperbole',
                'Personification',
                'Alliteration',
                'Oxymoron'
              ],
              correctAnswer: 'Personification',
              hints: [
                'Whispering and groaning are human vocal actions.',
                'The wind and iron gate are inanimate objects being given human abilities.',
                'Assigning human traits to non-human things is known as personification.'
              ],
              explanation: 'Giving human emotional actions (whispering mournfully, groaning) to inanimate elements (the wind and gate) is personification.',
              difficulty: 'EASY'
            },
            {
              id: 'q-eng-cp-2-1-2',
              topicId: 'top-eng-cp-2-1',
              type: 'MCQ',
              passageText: `His heart was an anvil, heavy and cold inside his chest as he stepped toward the headmaster's office.`,
              questionText: 'Which figurative language device is employed in the phrase "His heart was an anvil"?',
              options: [
                'Simile',
                'Metaphor',
                'Euphemism',
                'Personification'
              ],
              correctAnswer: 'Metaphor',
              hints: [
                'Does the sentence use "like" or "as"? No.',
                'It asserts that his heart *was* an anvil directly.',
                'A direct comparison without "like" or "as" is a metaphor.'
              ],
              explanation: 'Because the writer directly identifies the heart as an anvil without using "like" or "as", it is a metaphor symbolizing immense dread and weight.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-eng-cp-2-1-3',
              topicId: 'top-eng-cp-2-1',
              type: 'FILL_IN_THE_BLANK',
              questionText: 'Complete the term: A figure of speech that compares two different things using the words "like" or "as" is called a _______.',
              correctAnswer: 'simile',
              acceptedAnswers: ['simile', 'similes'],
              hints: [
                'The word rhymes with "facsimile".',
                'It starts with "s-i-m".',
                'For example: "fast as lightning" or "shines like gold".'
              ],
              explanation: 'A simile is a figure of speech comparing two distinct things using connecting words "like" or "as".',
              difficulty: 'EASY'
            },
            {
              id: 'q-eng-cp-2-1-4',
              topicId: 'top-eng-cp-2-1',
              type: 'MCQ',
              passageText: `The cellar smelled of sour rot and damp loam. A cold draught crawled over Marcus's ankles, prickly as thistle needles, while somewhere in the gloom water dripped with a rhythmic, hollow tap-tap-tap.`,
              questionText: 'Which two sensory categories are most vividly evoked in this excerpt?',
              options: [
                'Visual and Gustatory (Sight and Taste)',
                'Tactile and Olfactory (Touch and Smell)',
                'Auditory and Gustatory (Sound and Taste)',
                'Visual and Vestibular (Sight and Balance)'
              ],
              correctAnswer: 'Tactile and Olfactory (Touch and Smell)',
              hints: [
                '"Smelled of sour rot and damp loam" appeals to scent (olfactory).',
                '"Cold draught crawled... prickly as thistle needles" appeals to physical touch/sensation (tactile).',
                'Look for the option combining touch and smell.'
              ],
              explanation: 'The description focuses on the scent of sour rot (olfactory) and the cold, prickly physical sensation on the skin (tactile), establishing an unsettling mood.',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        },
        {
          id: 'top-eng-cp-2-2',
          chapterId: 'ch-eng-cp-2',
          topicNumber: '2.2',
          title: 'Character Development and Atmosphere in Narrative Texts',
          lessonMarkdown: `
# 2.2 Character Development & Atmosphere in Narrative Texts

In creative writing, dynamic characters and compelling atmospheres keep readers engaged. Rather than just *telling* the reader what a character is like, authors use the principle of **"Show, Don't Tell"**.

---

### Direct vs. Indirect Characterisation:

- **Direct Characterisation (Telling)**:
  *Example*: *"Jonathan was an impatient and bad-tempered apprentice."*
  *Effect*: Flat, leaves little for the reader's imagination to interpret.

- **Indirect Characterisation (Showing - S.T.E.A.L. Method)**:
  - **Speech**: What they say and how they say it (*"Snap out of it, fools! We don't have all day!"*).
  - **Thoughts**: Private inner feelings and moral struggles.
  - **Effects on others**: How surrounding characters react to them (retreating quietly when he steps into the room).
  - **Actions**: What they do under stress (drumming fingers violently on the counter, pacing).
  - **Looks**: Posture, facial ticks, unkempt clothing, furrowed brows.

---

### Building Atmosphere (Mood & Tone):
- **Atmosphere / Mood**: The emotional climate or feeling experienced by the reader (e.g., suspenseful, melancholic, tranquil, foreboding).
- **Tone**: The author's attitude towards the subject (e.g., sarcastic, reverent, somber, playful).

| Desired Atmosphere | Effective Environmental Details |
| :--- | :--- |
| **Foreboding / Suspense** | Stifling heat before a storm, flickering lanterns, muffled heartbeats, prolonged silence. |
| **Melancholy / Sadness** | Grey drizzle, wilted blossoms, neglected photographs, monotone ticking clock. |
| **Tranquility / Peace** | Golden late-afternoon sunlight, rhythmic lap of lake water, soft rustle of reeds. |
`,
          questions: [
            {
              id: 'q-eng-cp-2-2-1',
              topicId: 'top-eng-cp-2-2',
              type: 'MCQ',
              passageText: `Instead of answering, Arthur folded his arms tightly across his chest, took two brisk steps backwards toward the exit, and fixed his eyes rigidly upon the floorboards, biting the corner of his lower lip.`,
              questionText: 'What does Arthur’s body language indirectly reveal about his emotional state?',
              options: [
                'He is arrogant and feels superior to everyone present.',
                'He is defensive, uncomfortable, and eager to escape the interaction.',
                'He is thoroughly relaxed and confident of his success.',
                'He is exhausted and preparing to fall asleep.'
              ],
              correctAnswer: 'He is defensive, uncomfortable, and eager to escape the interaction.',
              hints: [
                'Observe the physical clues: folded arms, stepping back toward the exit, avoiding eye contact, lip biting.',
                'Crossing arms and moving toward the door are classic defensive and evasive actions.',
                'These actions show insecurity, discomfort, and defensiveness.'
              ],
              explanation: 'Folding arms creates a physical barrier, stepping toward the exit indicates a desire to flee, and avoiding eye contact reveals anxiety and defensiveness.',
              difficulty: 'EASY'
            },
            {
              id: 'q-eng-cp-2-2-2',
              topicId: 'top-eng-cp-2-2',
              type: 'MCQ',
              questionText: 'Which version best demonstrates the writer’s technique of **"Show, Don’t Tell"**?',
              options: [
                'Farida was extremely nervous about the violin audition.',
                'Farida’s fingers trembled as she tightened her bow, her stomach turning into knots with every chime of the hall clock.',
                'Farida had great anxiety because auditions are always very scary.',
                'Farida was a talented girl who felt very worried that morning.'
              ],
              correctAnswer: 'Farida’s fingers trembled as she tightened her bow, her stomach turning into knots with every chime of the hall clock.',
              hints: [
                '"Show, Don\'t Tell" relies on sensory details and physical actions instead of naming the emotion directly.',
                'Notice which sentence avoids the word "nervous" or "anxiety" and instead describes trembling fingers and stomach knots.',
                'The physical symptoms show the nervousness vividly.'
              ],
              explanation: 'Describing trembling fingers and physical stomach knots shows the physiological manifestations of fear rather than merely stating that she was nervous.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-eng-cp-2-2-3',
              topicId: 'top-eng-cp-2-2',
              type: 'FILL_IN_THE_BLANK',
              questionText: 'In literary analysis, the emotional feeling or climate created for the reader by the author’s setting and word choice is known as the _______.',
              correctAnswer: 'atmosphere',
              acceptedAnswers: ['atmosphere', 'mood'],
              hints: [
                'It begins with the letter "a" (or "m" for mood).',
                'Think of words like "suspenseful", "eerie", or "joyful".',
                'It also shares its name with the layer of gases surrounding a planet.'
              ],
              explanation: 'Atmosphere (or mood) is the overarching emotional sensation or climate created in a literary work.',
              difficulty: 'EASY'
            },
            {
              id: 'q-eng-cp-2-2-4',
              topicId: 'top-eng-cp-2-2',
              type: 'MCQ',
              passageText: `A single candle flickered on the damp slate table, casting wavering shadows that seemed to claw against the cellar walls. Above, the rhythmic creak of floorboards betrayed pacing footsteps that never stopped.`,
              questionText: 'Which overarching atmosphere is established by the writer’s word choices?',
              options: [
                'Lighthearted and celebratory',
                'Eerie and suspenseful',
                'Scholarly and academic',
                'Comforting and nostalgic'
              ],
              correctAnswer: 'Eerie and suspenseful',
              hints: [
                'Consider the details: single flickering candle, shadows clawing against walls, relentless pacing overhead.',
                'Do these details make the reader feel safe or uneasy?',
                'The feeling created is clearly tense, ominous, and suspenseful.'
              ],
              explanation: 'The imagery of shadows that "claw" against walls and relentless, unseen pacing overhead creates a tense, eerie atmosphere steeped in suspense.',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        }
      ]
    }
  ]
};
