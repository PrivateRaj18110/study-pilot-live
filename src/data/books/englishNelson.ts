import { Book } from '../../types';

export const englishNelsonBook: Book = {
  id: 'book-eng-nelson-7',
  subject: 'ENGLISH',
  title: 'English Students Book 7 (Nelson English)',
  authors: ['Wendy Wren', 'John Jackman'],
  edition: 'Standard Edition',
  coverColor: '#1865f2',
  description: 'Build rigorous grammatical foundations, mastering parts of speech, clause syntax, punctuation accuracy, and formal structural mechanics for Stage 7.',
  chapters: [
    {
      id: 'ch-eng-nel-1',
      bookId: 'book-eng-nelson-7',
      chapterNumber: 1,
      title: 'Nouns, Pronouns, and Determiners',
      description: 'Solidify your command of concrete vs. abstract nouns, collective groupings, relative/demonstrative pronouns, and precision with determiners.',
      topics: [
        {
          id: 'top-eng-nel-1-1',
          chapterId: 'ch-eng-nel-1',
          topicNumber: '1.1',
          title: 'Abstract & Collective Nouns with Proper Capitalisation',
          lessonMarkdown: `
# 1.1 Abstract and Collective Nouns & Capitalisation Rules

A **noun** is a naming word for people, places, objects, or concepts. In Stage 7, we categorise nouns systematically:

---

### Classification of Nouns:

1. **Concrete Nouns**: Physical things you can detect with the five senses (*desk, pebble, perfume, thunder*).
2. **Abstract Nouns**: Intangible concepts, feelings, qualities, or states of mind that cannot be touched or seen directly (*courage, perseverance, jealousy, liberty, truth*).
3. **Collective Nouns**: Names given to a collection, group, or gathering of persons, animals, or objects treated as a single entity:
   - A *pride* of lions
   - A *flock* of starlings
   - A *choir* of vocalists
   - A *fleet* of vessels
   - A *swarm* of bees
4. **Proper Nouns**: Specific names of individual persons, geographical locations, historical eras, days, and months. Always require a capital letter (*Kashmir, Shakespeare, Renaissance, Tuesday*).

---

### Cambridge Capitalisation Rules:
- Capitalise proper nouns, titles of books/plays, languages, and nationalities (*French, Japanese*).
- Do **not** capitalise common or abstract nouns unless they begin a sentence (*freedom*, *peace* do not take capitals mid-sentence).

> **Common Error Alert**: Do not confuse abstract nouns with adjectives!
> - Adjective: *"He was very **brave**."*
> - Abstract Noun: *"He showed immense **bravery**."*
`,
          questions: [
            {
              id: 'q-eng-nel-1-1-1',
              topicId: 'top-eng-nel-1-1',
              type: 'MCQ',
              questionText: 'Which of the words in the following sentence is an **abstract noun**?\n\n*"Her patience during the prolonged investigation earned the respect of the entire community."*',
              options: [
                'investigation',
                'patience',
                'community',
                'earned'
              ],
              correctAnswer: 'patience',
              hints: [
                'An abstract noun represents a quality, emotional state, or concept you cannot touch.',
                '"Community" is a group of people, "earned" is a verb.',
                '"Patience" is an intangible quality of endurance.'
              ],
              explanation: '"Patience" is an intangible quality or virtue, making it an abstract noun. "Community" is a collective/common noun, and "earned" is a past-tense verb.',
              difficulty: 'EASY'
            },
            {
              id: 'q-eng-nel-1-1-2',
              topicId: 'top-eng-nel-1-1',
              type: 'FILL_IN_THE_BLANK',
              questionText: 'Complete the collective noun phrase: A group of wolves hunting together in the wild is called a _______ of wolves.',
              correctAnswer: 'pack',
              acceptedAnswers: ['pack', 'a pack'],
              hints: [
                'The word rhymes with "back" and "track".',
                'Wolves form a disciplined social group called a...',
                'It starts with the letter "p".'
              ],
              explanation: 'The traditional collective noun for a grouping of wolves or hounds is a "pack".',
              difficulty: 'EASY'
            },
            {
              id: 'q-eng-nel-1-1-3',
              topicId: 'top-eng-nel-1-1',
              type: 'MCQ',
              questionText: 'Which sentence applies the correct rules of **capitalisation** throughout?',
              options: [
                'Last friday, Professor Higgins traveled across the Atlantic ocean to visit Paris.',
                'Last Friday, professor Higgins traveled across the atlantic ocean to visit Paris.',
                'Last Friday, Professor Higgins traveled across the Atlantic Ocean to visit Paris.',
                'Last Friday, Professor Higgins traveled across the Atlantic Ocean to visit paris.'
              ],
              correctAnswer: 'Last Friday, Professor Higgins traveled across the Atlantic Ocean to visit Paris.',
              hints: [
                'Days of the week ("Friday"), titles with names ("Professor Higgins"), proper geographical names ("Atlantic Ocean"), and cities ("Paris") must all be capitalised.',
                'Check both "Ocean" and "Friday".',
                'Both words in "Atlantic Ocean" must be capitalised because it is a specific proper body of water.'
              ],
              explanation: '"Friday" (day), "Professor Higgins" (formal title with name), "Atlantic Ocean" (proper geographical feature), and "Paris" (city) are all proper nouns requiring initial capitals.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-eng-nel-1-1-4',
              topicId: 'top-eng-nel-1-1',
              type: 'FILL_IN_THE_BLANK',
              questionText: 'Convert the adjective "curious" into its corresponding **abstract noun** form: The young scientist was filled with boundless _______.',
              correctAnswer: 'curiosity',
              acceptedAnswers: ['curiosity'],
              hints: [
                'Add the suffix "-ity" while making the slight spelling adjustment.',
                'Drop the "u" from "ous": c-u-r-i-o-s-i-t-y.',
                'Think of the famous saying: "_______ killed the cat."'
              ],
              explanation: 'The abstract noun form of the adjective "curious" is "curiosity".',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        },
        {
          id: 'top-eng-nel-1-2',
          chapterId: 'ch-eng-nel-1',
          topicNumber: '1.2',
          title: 'Relative and Demonstrative Pronouns & Determiners (Articles, Quantifiers)',
          lessonMarkdown: `
# 1.2 Relative & Demonstrative Pronouns and Determiners

In Stage 7 English, understanding how pronouns replace nouns and how determiners modify noun phrases ensures syntactical fluency.

---

### 1. Pronoun Types:
- **Relative Pronouns**: Introduce relative (adjectival) clauses that give more information about a noun:
  - **who / whom**: Refers to people (*"The architect **who** designed the tower..."*)
  - **which**: Refers to animals or inanimate objects (*"The manuscript **which** was lost..."*)
  - **that**: Refers to people, animals, or things in restrictive clauses (*"The hypothesis **that** was tested..."*)
  - **whose**: Indicates possession (*"The botanist **whose** thesis was published..."*)
- **Demonstrative Pronouns**: Point directly to specific things in relation to distance:
  - Singular: **this** (near), **that** (far)
  - Plural: **these** (near), **those** (far)

---

### 2. Determiners:
Determiners precede nouns to clarify which specific item or how much of an item is being discussed:
- **Articles**: Definite (**the**) vs. Indefinite (**a**, **an**).
- **Demonstrative Determiners**: *this* book, *those* theorems (modifying a noun directly).
- **Possessive Determiners**: *my, your, his, her, its, our, their*.
- **Quantifiers**: *many, few, several, each, every, all, both, neither*.
`,
          questions: [
            {
              id: 'q-eng-nel-1-2-1',
              topicId: 'top-eng-nel-1-2',
              type: 'MCQ',
              questionText: 'Choose the correct **relative pronoun** to complete the sentence:\n\n*"The surgeon _______ performed the cardiac procedure has received international acclaim."*',
              options: [
                'which',
                'who',
                'whom',
                'whose'
              ],
              correctAnswer: 'who',
              hints: [
                'The referent is "the surgeon", which is a human being acting as the subject of "performed".',
                'We use "which" for inanimate objects, not people.',
                '"Who" functions as the subject pronoun for people.'
              ],
              explanation: '"Who" is the subject relative pronoun used to refer to a person ("the surgeon") who performs the action.',
              difficulty: 'EASY'
            },
            {
              id: 'q-eng-nel-1-2-2',
              topicId: 'top-eng-nel-1-2',
              type: 'MCQ',
              questionText: 'In which of the following sentences is the word **"this"** functioning as a **pronoun** rather than a determiner?',
              options: [
                'This laboratory is equipped with high-powered microscopes.',
                'This will be the greatest achievement of our academic term.',
                'Take this textbook back to the circulation desk.',
                'We must investigate this anomaly thoroughly.'
              ],
              correctAnswer: 'This will be the greatest achievement of our academic term.',
              hints: [
                'A determiner directly precedes and modifies a noun (e.g. "this laboratory", "this textbook").',
                'A pronoun stands alone by itself, acting directly as the subject or object.',
                'In "This will be...", "this" stands alone as the subject.'
              ],
              explanation: 'In "This will be the greatest achievement...", "this" stands alone as the subject of the clause, making it a demonstrative pronoun. In the other choices, "this" modifies an adjacent noun as a determiner.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-eng-nel-1-2-3',
              topicId: 'top-eng-nel-1-2',
              type: 'FILL_IN_THE_BLANK',
              questionText: 'Insert the correct possessive determiner for a singular inanimate entity:\n\n*"The spacecraft resumed _______ programmed flight path toward Jupiter."*',
              correctAnswer: 'its',
              acceptedAnswers: ['its'],
              hints: [
                'Careful: Do NOT use an apostrophe! "It\'s" is the contraction for "it is".',
                'The possessive form has three letters.',
                'i-t-s.'
              ],
              explanation: '"Its" is the possessive determiner for an inanimate noun ("spacecraft"). "It\'s" with an apostrophe is a contraction meaning "it is" or "it has".',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-eng-nel-1-2-4',
              topicId: 'top-eng-nel-1-2',
              type: 'MCQ',
              questionText: 'Which quantifier should be used when referring to a countable group of individual items?\n\n*"There were _______ mistakes in her draft than in the previous version."*',
              options: [
                'less',
                'fewer',
                'little',
                'much'
              ],
              correctAnswer: 'fewer',
              hints: [
                'Mistakes are countable items (1 mistake, 2 mistakes).',
                'Use "less" with uncountable bulk nouns (e.g., less water, less sugar).',
                'Use "fewer" with plural countable nouns.'
              ],
              explanation: 'We use "fewer" for plural countable nouns ("mistakes"), whereas "less" is strictly used for uncountable bulk quantities ("less noise", "less time").',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        }
      ]
    },
    {
      id: 'ch-eng-nel-2',
      bookId: 'book-eng-nelson-7',
      chapterNumber: 2,
      title: 'Complex Sentences, Clauses, and Punctuation',
      description: 'Master sentence anatomy, subordinate clauses, subordinating conjunctions, dialogue conventions, apostrophes, and semicolon usage.',
      topics: [
        {
          id: 'top-eng-nel-2-1',
          chapterId: 'ch-eng-nel-2',
          topicNumber: '2.1',
          title: 'Dependent vs. Independent Clauses and Subordinating Conjunctions',
          lessonMarkdown: `
# 2.1 Clause Types & Subordinating Conjunctions

Building complex sentences allows writers to convey sophisticated causal and temporal relationships between ideas.

---

### Anatomy of a Sentence:

1. **Independent (Main) Clause**:
   - Contains a subject and a finite verb.
   - Expresses a complete thought and can stand alone as a grammatical sentence.
   - *Example*: *"The expedition reached the base camp."*

2. **Dependent (Subordinate) Clause**:
   - Contains a subject and a verb, but begins with a subordinating conjunction.
   - Cannot stand alone; leaves the reader hanging.
   - *Example*: *"Although the blizzard intensified..."*

---

### Subordinating Conjunctions (A WHITE BUS mnemonic):
- **A**: Although, After, As
- **WH**: While, When, Where, Whereas, Wherever
- **I**: If
- **T**: Though
- **E**: Even though, Even if
- **B**: Because, Before
- **U**: Unless, Until
- **S**: Since, So that

---

### Punctuation Rule for Complex Sentences:
- If the **dependent clause comes first**, you MUST place a comma after it:
  *Example*: *"Because the bridge had collapsed**,** the convoy took a detour."*
- If the **independent clause comes first**, you usually do NOT need a comma:
  *Example*: *"The convoy took a detour because the bridge had collapsed."*
`,
          questions: [
            {
              id: 'q-eng-nel-2-1-1',
              topicId: 'top-eng-nel-2-1',
              type: 'MCQ',
              questionText: 'Which of the following is a **dependent (subordinate) clause** that cannot stand alone as a complete sentence?',
              options: [
                'The archaeologists catalogued every artifact.',
                'Because the river overflowed its banks during the night.',
                'The dawn broke with crystal clarity.',
                'Heavy rain flooded the ancient cellar.'
              ],
              correctAnswer: 'Because the river overflowed its banks during the night.',
              hints: [
                'Look for a clause introduced by a subordinating conjunction.',
                '"Because" creates a cause that requires a consequence to finish the thought.',
                'Without a main clause, it is a sentence fragment.'
              ],
              explanation: '"Because the river overflowed its banks during the night" starts with the subordinating conjunction "Because" and does not form a complete thought on its own.',
              difficulty: 'EASY'
            },
            {
              id: 'q-eng-nel-2-1-2',
              topicId: 'top-eng-nel-2-1',
              type: 'MCQ',
              questionText: 'Which sentence is **punctuated correctly** with comma placement?',
              options: [
                'Although the engine was overheating the driver refused to stop.',
                'Although the engine was overheating, the driver refused to stop.',
                'The driver refused to stop, although the engine was overheating.',
                'Although, the engine was overheating the driver refused to stop.'
              ],
              correctAnswer: 'Although the engine was overheating, the driver refused to stop.',
              hints: [
                'When a subordinate clause begins a sentence, a comma must separate it from the main clause.',
                'The subordinate clause is "Although the engine was overheating".',
                'Place the comma immediately after "overheating".'
              ],
              explanation: 'When a dependent clause precedes the independent clause, a comma is required right after the dependent clause to separate the two ideas clearly.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-eng-nel-2-1-3',
              topicId: 'top-eng-nel-2-1',
              type: 'FILL_IN_THE_BLANK',
              questionText: 'Identify the subordinating conjunction in the following sentence:\n\n*"We cannot launch the weather balloon unless the cloud cover clears."*',
              correctAnswer: 'unless',
              acceptedAnswers: ['unless'],
              hints: [
                'It is a conditional word that means "except if".',
                'It connects "launch the weather balloon" with "the cloud cover clears".',
                'Starts with the letter "u".'
              ],
              explanation: '"Unless" is the subordinating conjunction introducing the condition for launching the balloon.',
              difficulty: 'EASY'
            },
            {
              id: 'q-eng-nel-2-1-4',
              topicId: 'top-eng-nel-2-1',
              type: 'MCQ',
              questionText: 'What type of sentence is formed when two independent clauses are joined by a coordinating conjunction (FANBOYS: for, and, nor, but, or, yet, so)?',
              options: [
                'Simple sentence',
                'Complex sentence',
                'Compound sentence',
                'Minor sentence'
              ],
              correctAnswer: 'Compound sentence',
              hints: [
                'A sentence with one independent clause is simple.',
                'A sentence with an independent clause + dependent clause is complex.',
                'Two independent clauses linked by AND / BUT / SO form a compound sentence.'
              ],
              explanation: 'A compound sentence contains two or more independent clauses joined by a coordinating conjunction (such as and, but, or, so) or a semicolon.',
              difficulty: 'MEDIUM'
            }
          ]
        },
        {
          id: 'top-eng-nel-2-2',
          chapterId: 'ch-eng-nel-2',
          topicNumber: '2.2',
          title: 'Direct Speech, Apostrophes for Possession, and Semicolon Usage',
          lessonMarkdown: `
# 2.2 Direct Speech, Apostrophes, and Semicolons

Accurate punctuation is vital for clarity and precision in Cambridge Lower Secondary Stage 7 examinations.

---

### 1. Direct Speech Punctuation:
Follow these four essential rules when writing dialogue:
1. Enclose the speaker's exact spoken words in speech marks (inverted commas): \`" ... "\`
2. Begin the speech with a capital letter: \`"The telescope is calibrated," whispered Maya.\`
3. Place punctuation (*comma, question mark, exclamation mark*) **inside** the closing quotation mark.
4. **New speaker = New line** (new paragraph).

---

### 2. Apostrophes for Possession:
- **Singular Noun**: Add \`'s\` (*"The student's locker"*, *"James's notebook"*).
- **Plural Noun ending in -s**: Add only the apostrophe \`'\` (*"The students' lockers"*, *"The players' jerseys"*).
- **Irregular Plural Noun not ending in -s**: Add \`'s\` (*"The children's playground"*, *"The women's tournament"*).

---

### 3. The Semicolon (\`;\`):
A semicolon links two closely related independent clauses without needing a coordinating conjunction (*and, but*):
- *Example*: *"The wind died down completely; the forest fell dead silent."*
- *Rule*: Each side of the semicolon must be capable of standing alone as a complete sentence!
`,
          questions: [
            {
              id: 'q-eng-nel-2-1-5',
              topicId: 'top-eng-nel-2-2',
              type: 'MCQ',
              questionText: 'Which sentence correctly punctuates the direct speech according to standard Cambridge conventions?',
              options: [
                '"We must depart immediately" whispered the navigator, "before the tide turns."',
                '"We must depart immediately," whispered the navigator, "before the tide turns."',
                '"We must depart immediately," whispered the navigator "before the tide turns".',
                '"we must depart immediately," whispered the navigator, "Before the tide turns."'
              ],
              correctAnswer: '"We must depart immediately," whispered the navigator, "before the tide turns."',
              hints: [
                'Check punctuation marks inside speech marks.',
                'The comma after "immediately" must be inside the speech marks: "immediately,"',
                'Because the second part is a continuation of the same sentence, "before" should not be capitalised.'
              ],
              explanation: 'A comma is placed inside the first closing quote mark, and since the sentence continues after "whispered the navigator,", "before" remains in lowercase with a final period inside the quotes.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-eng-nel-2-1-6',
              topicId: 'top-eng-nel-2-2',
              type: 'MCQ',
              questionText: 'Which sentence correctly indicates that the common room belongs to **multiple teachers**?',
              options: [
                'The teacher\'s common room was newly painted.',
                'The teachers\' common room was newly painted.',
                'The teachers common room was newly painted.',
                'The teachers\'s common room was newly painted.'
              ],
              correctAnswer: 'The teachers\' common room was newly painted.',
              hints: [
                'The plural form of "teacher" is "teachers".',
                'For regular plural nouns ending in "s", add only an apostrophe at the end.',
                'Therefore: teachers + \' = teachers\'.'
              ],
              explanation: 'For a regular plural noun ending in "s" ("teachers"), possession is shown by placing an apostrophe after the final "s" ("teachers\'").',
              difficulty: 'EASY'
            },
            {
              id: 'q-eng-nel-2-1-7',
              topicId: 'top-eng-nel-2-2',
              type: 'MCQ',
              questionText: 'In which sentence is the **semicolon** used correctly?',
              options: [
                'The test was challenging; but everyone completed it.',
                'The test was challenging; however, everyone completed it.',
                'Because the test was challenging; everyone needed extra time.',
                'The test was challenging; although some finished early.'
              ],
              correctAnswer: 'The test was challenging; however, everyone completed it.',
              hints: [
                'Do not use a semicolon right before a coordinating conjunction like "but".',
                'A semicolon can link two independent clauses with a conjunctive adverb like "however".',
                'Both "The test was challenging" and "everyone completed it" are complete independent clauses.'
              ],
              explanation: 'A semicolon correctly connects two related independent clauses separated by the conjunctive adverb "however" (which is followed by a comma).',
              difficulty: 'CHECKPOINT_CHALLENGE'
            },
            {
              id: 'q-eng-nel-2-1-8',
              topicId: 'top-eng-nel-2-2',
              type: 'FILL_IN_THE_BLANK',
              questionText: 'Insert the correctly punctuated possessive form of the irregular plural noun "children":\n\n*"The _______ coats were hung neatly in the cloakroom."*',
              correctAnswer: "children's",
              acceptedAnswers: ["children's", "childrens'"],
              hints: [
                '"Children" is already plural without an "s".',
                'For irregular plurals that don\'t end in "s", add apostrophe followed by "s".',
                'Type: children\'s'
              ],
              explanation: 'Because "children" is an irregular plural that does not end in "-s", its possessive form requires an apostrophe followed by "s": "children\'s".',
              difficulty: 'MEDIUM'
            }
          ]
        }
      ]
    }
  ]
};
