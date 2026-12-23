import type { EnglishModule } from './types';

export const comprehensionModule: EnglishModule = {
  id: 'comprehension',
  title: 'Reading Comprehension',
  category: 'Reading',
  description: 'Read fiction, a school investigation and an opinion article. Practise finding evidence, making inferences and explaining how a text is built.',
  keywords: ['passage', 'inference', 'evidence', 'writer’s effect', 'vocabulary in context', 'retrieval', 'purpose'],
  lesson: `
## Read for the whole meaning first

On your first reading, work out who or what the text is about and how it develops. You might note **a problem**, **a change of mind**, or **a claim and its evidence**. On your second reading, go to the paragraphs named in each question and read the sentences around the detail you need.

## Match your answer to the question

- When asked to **find**, **state** or **give**, supply the exact information requested. Give two different details when the question asks for two.
- When asked to explain **in your own words**, keep the meaning and use your own phrasing. Names and technical terms can stay the same.
- When asked to **infer** or say what something **suggests**, draw a conclusion from a clue in the text. Explain how the clue supports it.
- When asked to **quote** or **select**, copy the shortest relevant word or phrase accurately. If asked to explain it too, add a sentence in your own words.
- When asked what a word means **in context**, use nearby clues, then test whether your suggested meaning makes sense in the sentence.
- When asked **how** the writer creates an effect, identify a choice in wording or organisation and explain what that choice adds to the meaning.

## Work an inference from the evidence

> Tara put the unopened envelope under a stack of books. When her brother asked if the results had arrived, she began sorting pencils.

**Question**

What can you infer about Tara's attitude to receiving her results? Give evidence.

**Model answer**

Tara seems reluctant to face her results. She hides the envelope unopened and starts another task when her brother brings it up, suggesting she is trying to put off dealing with it.

The conclusion **reluctant to face her results** goes beyond the stated actions. The details about the envelope and pencils give the reader reasons to accept it. The passage leaves Tara’s actual results unknown.

## Explain a deliberate choice

For a word-choice question, focus on the associations of the selected words. If the writer says *“the gate swallowed the last of the light”*, **swallowed** makes the disappearance feel complete and gives the gate a threatening quality.

For a structure question, look at what the writer does with the order of information. Look for a shift in focus, an earlier detail returning at the end, a contrast between paragraphs, or a question answered later. Give the difference that choice makes to the reader’s understanding.

## Check your written answers

Use the question’s marks to judge the detail needed. For a two-mark inference with evidence, give the inference and a supporting clue. After a timed attempt, compare the ideas in your response with the marking guidance. Alternative wording can earn credit when it gives the same meaning and suits the text.
`,
  checks: [
    {
      id: 'reading-check-command',
      prompt: 'A question asks you to infer a character’s feelings and support your answer. What should you write?',
      options: [
        'An accurate copy of the whole paragraph',
        'The feeling you infer and a detail that supports it',
        'A prediction about what the character might do after the story ends',
        'A list of every feeling mentioned in the passage',
      ],
      answer: 1,
      explanation: 'The feeling is your conclusion. The selected detail gives a reader a reason to accept that conclusion.',
    },
    {
      id: 'reading-check-context',
      prompt: '“The crowd thinned as the rain grew heavier, until only two people stood at the gate.” What does “thinned” mean here?',
      options: ['Spread to another gate', 'Began to speak quietly', 'Started to move faster', 'Decreased in number'],
      answer: 3,
      explanation: 'The phrase “only two people” shows that fewer and fewer people remained.',
    },
    {
      id: 'reading-check-structure',
      prompt: 'An article opens with a question about a muddy path and ends by answering it. What aspect of the article are you describing?',
      options: ['Its structure', 'Its vocabulary', 'Its setting', 'Its punctuation'],
      answer: 0,
      explanation: 'The placement of the question and its answer concerns the order of ideas across the article.',
    },
  ],
  passages: [
    {
      id: 'one-minute-of-home',
      title: 'One Minute of Home',
      genre: 'Fiction',
      level: 'Foundation',
      paragraphs: [
        'On the morning before the move, Meera walked down to the railway station with her phone. Her brother, who had left for college in August, had sent her a voice message the night before. “Bring me one minute of home,” he had said. “Any minute you like.” She had decided on the station clock. Its chime had reached their kitchen every evening when the windows were open.',
        'On Platform Two, Meera held her phone towards the clock. The minute hand pointed to twenty-three past ten. She waited, rehearsing what she would say at the start of the recording, until the tea seller called, “Are you expecting it to move?” He wiped the counter with a blue cloth. “It stopped in October. They’re still waiting for a part.” Meera lowered her phone. She had spent so long imagining the sound that the silence felt like a mistake someone ought to correct.',
        'She turned to go, then heard a little clink. The tea seller had set a glass on its saucer. He set down another one, then another, arranging them in a row. Behind her, the crossing gate rattled. A child on the footbridge counted the steps in a loud, uncertain voice. At “eleven” he stumbled, laughed and started again. Meera remembered her brother doing exactly that to annoy her on their way to school. She lifted the phone and pressed record.',
        'A warning appeared as the recording ended. There was just enough room to save it if she deleted something else. At the top of her files was the tidy little introduction she had prepared at home, with its formal welcome and carefully pronounced station name. She listened to the first few seconds, then deleted it.',
        'That evening, her brother opened a sound file called “Platform Two, 10:23”. It began with the click of a glass against a saucer. There was no introduction. Underneath the file was a message of six words. “Wait till he starts counting again.”',
      ],
      checks: [
        {
          id: 'home-check-opening',
          prompt: 'What first makes Meera choose the station clock for her recording?',
          options: [
            'Her brother asked specifically for a recording of the clock.',
            'The clock used to be audible from the family’s kitchen.',
            'A train was due at twenty-three past ten.',
            'The tea seller had recently repaired the clock.',
          ],
          answer: 1,
          explanation: 'Paragraph 1 links the chime to a regular sound in the family’s home.',
        },
        {
          id: 'home-check-turning-point',
          prompt: 'Which moment changes what Meera decides to record?',
          options: [
            'The phone displays a storage warning.',
            'The tea seller tells her when the clock stopped.',
            'Her brother opens the sound file.',
            'The child counting on the footbridge reminds her of her brother.',
          ],
          answer: 3,
          explanation: 'The stopped clock spoils the original plan. The child’s counting gives Meera a new reason to record the station as it is.',
        },
      ],
      questions: [
        {
          id: 'home-recording',
          prompt: 'What does Meera’s brother ask her to bring? Give the length of the recording in your answer.',
          skill: 'Retrieval',
          marks: 1,
          answer: 'He asks for a one-minute recording of home.',
          explanation: 'Award 1 mark for identifying both the link to home and the one-minute duration. Accept “one minute of home” from the text.',
        },
        {
          id: 'home-sounds',
          prompt: 'Give two sounds Meera hears in paragraph 3 before she presses record.',
          skill: 'Selecting details',
          marks: 2,
          answer: 'She hears a glass clink against its saucer and the crossing gate rattle.',
          explanation: 'Award 1 mark per distinct sound, up to 2. Accept the glass clink, the crossing gate rattling, the child counting or the child laughing.',
        },
        {
          id: 'home-silence',
          prompt: 'In paragraph 2, the silence “felt like a mistake someone ought to correct”. What does this suggest about Meera’s reaction to the stopped clock?',
          skill: 'Inference',
          marks: 2,
          answer: 'She is disappointed and finds the silence unsettling because the regular chime has been part of home for her. The words “ought to correct” suggest she feels the station should still sound the way she remembers it.',
          explanation: 'Award 1 mark for a plausible reaction such as disappointment or unease and 1 mark for connecting that reaction to the wording or to her strong expectation of the familiar sound.',
        },
        {
          id: 'home-tidy',
          prompt: 'Explain what “tidy” suggests about Meera’s planned introduction in paragraph 4. Use a detail from the same sentence.',
          skill: 'Vocabulary in context',
          marks: 2,
          answer: '“Tidy” means carefully prepared and polished. She had planned a formal welcome and was careful about the way she pronounced the station name.',
          explanation: 'Award 1 mark for a meaning such as polished, controlled or carefully prepared and 1 mark for either specific detail from the sentence.',
        },
        {
          id: 'home-ending',
          prompt: 'Compare the sound Meera plans to record in paragraph 1 with the sounds mentioned at the end. Explain how the ending develops her brother’s idea of “home”.',
          skill: 'Structure',
          marks: 3,
          answer: 'Meera starts by looking for one familiar sound, the clock’s chime. The ending returns to the recording but draws attention to an ordinary glass clinking and a child counting. Those everyday sounds can express home because the counting connects the place with a memory she shares with her brother.',
          explanation: 'Award 1 mark for the planned clock chime, 1 mark for an accurate sound from the ending and 1 mark for explaining how the shift connects home with everyday experience or a shared memory.',
        },
      ],
    },
    {
      id: 'where-the-rain-goes',
      title: 'Where the Rain Goes',
      genre: 'Informative report',
      level: 'Intermediate',
      paragraphs: [
        'On rainy mornings, pupils at Nalari School avoided the western gate. A shallow pool stretched across the path, even when the grass beside the eastern gate was already dry. The school garden club wanted to know whether the ground surface helped explain the difference. The two gates stood on different slopes, so watching the rain at the gates alone could give the club only a rough comparison.',
        'The club chose two equal-sized strips on the same gentle slope behind the sports shed. One strip was covered in grass. The other was bare, with soil packed hard by years of foot traffic. The pupils gave each strip the same amount of water over the same time and placed shallow trays at the lower ends to collect water that ran off the surface. By testing the two strips on the same slope, they reduced one of the differences they had noticed at the gates.',
        'The tray below the bare strip caught four litres. The one below the grass caught just over one litre. In a second trial, the two groups of pupils swapped strips to see whether the way they poured the water affected the result. More water still reached the tray below the bare ground. The pupils kept both sets of figures and sketched arrows to show the direction the water took across each strip.',
        'The club called the result “promising but provisional”. Rain would fall over a much larger area than their strips. They had measured the water ending up in the trays, but they had not measured how much water stayed among the grass blades or how much sank into the soil. Nor could they be certain how much water reached the western gate from other parts of the school grounds.',
        'The club’s report suggested a small trial beside the western path. The grounds team could plant a narrow grass strip and record how long the pool remains after several showers. The proposal included keeping the old drain clear. If the pool lingered as before, the team would have reason to check where the rest of the water was coming from.',
      ],
      checks: [
        {
          id: 'rain-check-method',
          prompt: 'Why did the club choose two strips on the same gentle slope?',
          options: [
            'To give the school a reason to move the western gate',
            'To increase the amount of water reaching each tray',
            'To make the ground surfaces easier to compare by keeping the slope similar',
            'To ensure each strip collected exactly the same amount of rain',
          ],
          answer: 2,
          explanation: 'Different slopes could affect the comparison. Using a shared slope helps the club focus on the difference between grass and bare ground.',
        },
        {
          id: 'rain-check-main-idea',
          prompt: 'Which statement best sums up the report?',
          options: [
            'A small test linked grass with less surface runoff at the test site, and the club proposed a follow-up near the gate.',
            'The club has solved the problem at the western gate by proving that the drain is blocked.',
            'The club showed that grass absorbs every drop of rain.',
            'The report explains why the two gates should be built on the same slope.',
          ],
          answer: 0,
          explanation: 'This answer includes both the observed result and the cautious next step. The site at the western gate still has to be tested.',
        },
      ],
      questions: [
        {
          id: 'rain-gates',
          prompt: 'Give one difference between the two gates that made a direct comparison difficult.',
          skill: 'Retrieval',
          marks: 1,
          answer: 'The two gates were on different slopes.',
          explanation: 'Award 1 mark for the difference in slope. The western pool is the observation the club wanted to explain.',
        },
        {
          id: 'rain-amounts',
          prompt: 'Use the figures in paragraph 3 to compare the trays after the first trial.',
          skill: 'Using evidence',
          marks: 2,
          answer: 'The bare strip produced more runoff in the trays. Its tray caught four litres, while the tray below the grass caught just over one litre.',
          explanation: 'Award 1 mark for the correct direction of the comparison and 1 mark for accurate quantities assigned to both surfaces.',
        },
        {
          id: 'rain-provisional',
          prompt: 'Explain “provisional” in your own words and give one reason the club used that word.',
          skill: 'Vocabulary in context',
          marks: 2,
          answer: 'The finding was tentative and might change with more evidence. The strips were much smaller than the area over which real rain would fall.',
          explanation: 'Award 1 mark for tentative, subject to revision or needing further confirmation, and 1 mark for a textual limitation. Accept the small test area, the unmeasured water retained or absorbed, or uncertainty about other sources of water at the gate.',
        },
        {
          id: 'rain-critique',
          prompt: 'A pupil says the missing water “must all have soaked into the soil”. Explain one reason the club’s method cannot support that claim.',
          skill: 'Evaluating evidence',
          marks: 2,
          answer: 'The trays measured only the water that ran off. Some water might have remained on or among the grass blades, and the club did not measure that amount.',
          explanation: 'Award 1 mark for identifying what the trays measured and 1 mark for explaining that an unmeasured alternative, such as water retained by the grass, could account for some of the difference.',
        },
        {
          id: 'rain-order',
          prompt: 'Explain why the writer discusses the limitations of the experiment in paragraph 4 before describing the recommendation in paragraph 5.',
          skill: 'Structure',
          marks: 3,
          answer: 'Paragraph 4 shows that the small test has left uncertainties, especially about where the real pool gets its water. This helps readers understand why paragraph 5 recommends a small, monitored trial at the actual gate before treating grass as a solution. The move from limitations to recommendation makes the club sound careful about the strength of its evidence.',
          explanation: 'Award 1 mark for identifying an uncertainty or limitation, 1 mark for linking it to the proposed follow-up, and 1 mark for explaining the effect of that order on the reader’s understanding of the recommendation.',
        },
      ],
    },
    {
      id: 'a-shelf-for-things',
      title: 'A Shelf for Things We Use Twice',
      genre: 'Opinion article',
      level: 'Challenge',
      paragraphs: [
        'Last month I borrowed a book on astronomy from our town library. That was the easy part. To try the book’s first activity, I also needed a pair of binoculars. The shop window had three pairs, each costing more than I could justify for two clear evenings. The library could supply the instructions. The equipment was still on the other side of a price tag.',
        'I would like our library to try a modest equipment-lending scheme. A single cupboard could hold items people often need for a short time, such as binoculars, measuring tapes and a few board games. We already expect a library book to pass through several pairs of hands. A useful object that spends most of its life on one family’s shelf could do the same.',
        'The scheme would still take work. A librarian would have to check that every kit came back complete, and a broken clasp could hold up the next loan. The answer is to begin with sturdy objects and keep the list short. Each kit could carry a simple contents list, so the borrower and the librarian can both check it quickly. The pilot should have its own small budget. Our book collection already has enough calls on its funds.',
        'We should also think carefully about deposits. A large deposit would protect the cupboard from some losses, but it might build a second queue, one made up of people who can see what is available and still cannot take it home. A short loan period, booking reminders and clear rules for missing parts would give the library ways to encourage returns. Keeping track of those returns would show whether the rules work.',
        'Give the cupboard one school term. Record how many times the equipment goes out, how much staff time it takes and which items stay untouched. Ask borrowers which activity they were able to try. If the figures show that the scheme is affordable and people use it, keep it. My astronomy book sent me outside to look up. A pair of borrowed binoculars would have helped me see what I was looking for.',
      ],
      checks: [
        {
          id: 'shelf-check-position',
          prompt: 'Which option best describes the writer’s position?',
          options: [
            'The library should immediately buy equipment for every activity described in its books.',
            'The library should ask borrowers to replace every damaged object before the trial ends.',
            'The library should run a small trial and assess demand and cost before deciding whether to continue.',
            'The library should offer only equipment that people use on clear evenings.',
          ],
          answer: 2,
          explanation: 'The limited cupboard in paragraph 2 and the one-term review in paragraph 5 define the proposal.',
        },
        {
          id: 'shelf-check-objection',
          prompt: 'What is the purpose of mentioning a broken clasp in paragraph 3?',
          options: [
            'To illustrate a practical problem that could delay a loan',
            'To show that borrowers are already returning damaged equipment',
            'To argue that binoculars should be the only item in the cupboard',
            'To explain how a deposit would be refunded',
          ],
          answer: 0,
          explanation: 'The clasp is a concrete example of the work and delays the proposed scheme could create.',
        },
      ],
      questions: [
        {
          id: 'shelf-modest',
          prompt: 'Explain “modest” as it is used in paragraph 2. Support your meaning with one detail from the paragraph.',
          skill: 'Vocabulary in context',
          marks: 2,
          answer: '“Modest” means limited in size or scope. The writer imagines only one cupboard for the equipment.',
          explanation: 'Award 1 mark for small-scale or limited and 1 mark for the single cupboard or the limited range of example items.',
        },
        {
          id: 'shelf-objection',
          prompt: 'Identify two practical problems raised in paragraph 3. For each, explain a response the writer offers in that paragraph.',
          skill: 'Tracking an argument',
          marks: 4,
          answer: 'Checking every returned kit could take staff time. A brief contents list could make that check quicker. Breakages could delay loans, so the scheme could start with sturdy objects.',
          explanation: 'Award 1 mark for each valid problem and 1 mark for each correctly linked response, up to 4. Also accept a risk to the book budget paired with a separate budget for the trial.',
        },
        {
          id: 'shelf-queue',
          prompt: 'What does “a second queue” suggest in paragraph 4? Explain how the image helps the writer make their point about deposits.',
          skill: 'Writer’s language',
          marks: 3,
          answer: 'The “second queue” represents people effectively set apart because they cannot afford the deposit. They are close enough to see what is offered but cannot borrow it. The image makes financial exclusion easy to picture and shows how a safeguard could undermine access to the scheme.',
          explanation: 'Award 1 mark for identifying borrowers unable to afford the deposit, 1 mark for explaining their loss of access and 1 mark for explaining how the image makes that barrier visible or persuasive.',
        },
        {
          id: 'shelf-bookending',
          prompt: 'How does returning to the astronomy book in the final paragraph strengthen the article?',
          skill: 'Structure',
          marks: 3,
          answer: 'The opening uses the book and unaffordable binoculars to illustrate a gap between knowing about an activity and being able to try it. The ending returns to the same example after setting out the trial. This helps readers picture the practical difference the scheme could make to an individual borrower.',
          explanation: 'Award 1 mark for the opening’s problem, 1 mark for recognising the return to it after the proposal, and 1 mark for explaining the persuasive effect of giving readers a concrete outcome to imagine.',
        },
        {
          id: 'shelf-review',
          prompt: 'Choose one piece of information the writer wants collected during the trial. Explain one specific decision it could help the library make.',
          skill: 'Evaluating a proposal',
          marks: 2,
          answer: 'The library could record which items stayed untouched, then use that information to decide which items to remove or replace if the scheme continues.',
          explanation: 'Award 1 mark for a measure from paragraph 5 and 1 mark for a specific, sensible decision linked to that measure. Accept loan counts informing whether demand justifies continuation, staff time informing resourcing, or borrower accounts helping the library choose equipment that enables useful activities.',
        },
      ],
    },
  ],
};
