import type { EnglishModule } from './types';

export const grammarModules: EnglishModule[] = [
  {
    id: 'sentence-structure',
    title: 'Sentence Structure and Clauses',
    category: 'Grammar',
    description: 'Find subjects and clauses, identify the four sentence structures, and fix fragments and run-ons.',
    keywords: ['subject', 'predicate', 'object', 'complement', 'phrase', 'clause', 'simple', 'compound', 'complex', 'compound-complex', 'fragment', 'run-on'],
    lesson: `
## Start with the subject and predicate

In “The art club painted two signs after lunch,” **the art club** is the subject. **Painted two signs after lunch** is the predicate, which tells us what the subject did. Inside the predicate, **painted** is the verb, **two signs** is its direct object, and **after lunch** adds time. A linking verb can be followed by a subject complement. In “The signs look bright,” **bright** describes the subject.

## Find the clauses

For these exercises, look for groups with their own subject and finite verb. A finite verb shows tense or includes a modal such as **can** or **might**. In “We packed up **before the rain started**,” the highlighted group has the subject **the rain** and the verb **started**. It is a dependent clause because **before** ties it to the main clause **we packed up**. In “We packed up **before the rain**,” the highlighted group is a phrase.

A dependent clause may tell you when or why something happened, describe a noun, or fill a role such as the object of a verb.

- **Adverbial clause** in “We stayed inside **because the path was flooded**.” It tells why we stayed.
- **Relative clause** in “The path **that runs by the river** is flooded.” It describes **the path**.
- **Noun clause** in “We knew **that the path was flooded**.” It tells what we knew.

## Classify by clause count

- **Simple** has one independent clause. “Mira checked the gate and locked the shed.”
- **Compound** has two or more independent clauses with no dependent clause. “Mira checked the gate, and Arun locked the shed.”
- **Complex** has one independent clause with at least one dependent clause. “Before the bus arrived, Mira locked the shed.”
- **Compound-complex** has two or more independent clauses and at least one dependent clause. “Before the bus arrived, Mira checked the gate, and Arun locked the shed.”

## Work through a longer sentence

In “Although it was late, Leena finished the poster, and Vikram put it on the noticeboard,” first underline **was**, **finished**, and **put**. Match each to its subject. **Although it was late** depends on another clause. **Leena finished the poster** and **Vikram put it on the noticeboard** can stand alone. Two independent clauses and one dependent clause make it **compound-complex**.

## Punctuate the join

- Put a comma after an opening adverbial clause in a sentence like “When the bell rang, we closed our notebooks.” The same clause usually needs no comma when it follows the main clause, as in “We closed our notebooks when the bell rang.”
- Use a period or join closely related independent clauses with a comma and a conjunction such as **and**, **but**, or **so**. “The bell rang, we closed our notebooks” has a comma splice. “The bell rang, so we closed our notebooks” repairs it and shows the relationship.
- Attach a dependent-clause fragment to a main clause. “Because the footbridge was closed” becomes complete in “We took the longer route because the footbridge was closed.”

> **Exam check** Count independent clauses before naming the structure. In “Mira checked the gate and locked the shed,” **and** joins two verbs that share the subject **Mira**, so the sentence is simple.
`,
    checks: [
      {
        id: 'structure-subject',
        prompt: 'What is the complete subject of “The new students from Class 7 painted the wall after school”?',
        options: ['painted the wall', 'The new students from Class 7', 'The wall', 'after school'],
        answer: 1,
        explanation: 'The complete subject includes the head noun “students” and the words that identify which students painted.',
      },
      {
        id: 'structure-phrase-clause',
        prompt: 'Which word group is a dependent clause?',
        options: ['under the tall bridge', 'near the school gate', 'before the first race', 'although the ground was wet'],
        answer: 3,
        explanation: '“The ground” is the subject and “was” is the finite verb. “Although” makes the group dependent on a main clause.',
      },
      {
        id: 'structure-simple',
        prompt: 'How is “Rohan opened the notebook and copied the diagram” classified by structure?',
        options: ['Simple', 'Compound', 'Complex', 'Compound-complex'],
        answer: 0,
        explanation: 'Rohan is the shared subject of “opened” and “copied”. The sentence has one independent clause with two coordinated verbs.',
      },
      {
        id: 'structure-compound',
        prompt: 'Which sentence is compound?',
        options: [
          'Neha packed her bag and left the classroom.',
          'Before Neha left, she packed her bag.',
          'Neha packed her bag, and Ajay turned off the lights.',
          'After Neha packed her bag, Ajay turned off the lights, and they left.',
        ],
        answer: 2,
        explanation: '“Neha packed her bag” and “Ajay turned off the lights” can each stand alone. There is no dependent clause.',
      },
      {
        id: 'structure-relative-clause',
        prompt: 'In “The cyclist who fixed the chain finished the race,” which clause describes the cyclist?',
        options: ['who fixed the chain', 'The cyclist', 'finished the race', 'fixed the chain finished'],
        answer: 0,
        explanation: '“Who fixed the chain” is a relative clause that identifies which cyclist finished the race.',
      },
      {
        id: 'structure-compound-complex',
        prompt: 'What is the structure of “When the final bell rang, Leena closed her book, and Tariq cleared the table”?',
        options: ['Compound', 'Complex', 'Simple', 'Compound-complex'],
        answer: 3,
        explanation: 'The opening clause is dependent. “Leena closed her book” and “Tariq cleared the table” are two independent clauses.',
      },
      {
        id: 'structure-comma-splice',
        prompt: 'Which version fixes the comma splice and shows that the rain caused the cancellation?',
        options: [
          'It rained heavily, the game was cancelled.',
          'It rained heavily, so the game was cancelled.',
          'The game was cancelled, because it rained heavily, so.',
          'Although it rained heavily, and the game was cancelled.',
        ],
        answer: 1,
        explanation: 'The comma and “so” correctly join the two independent clauses and show that the cancellation followed from the rain.',
      },
    ],
    practice: [
      {
        id: 'structure-combine',
        prompt: 'Join these two ideas into one complex sentence that makes the reason clear. “The shop closed early. The power went out.” Underline or identify the dependent clause.',
        marks: 3,
        answer: 'Because the power went out, the shop closed early. The dependent clause is “Because the power went out”.',
        explanation: 'Award one mark for a dependent reason clause, one mark for a complete main clause and a correct join, and one mark for identifying the whole dependent clause. “The shop closed early because the power went out” is also valid.',
      },
      {
        id: 'structure-label-clauses',
        prompt: 'Label the independent and dependent clauses in “Although the map was old, Tara found the trail, and Dev marked the turning.” Then name the sentence structure.',
        marks: 3,
        answer: 'Dependent clause, “Although the map was old.” Independent clauses, “Tara found the trail” and “Dev marked the turning.” The sentence is compound-complex.',
        explanation: 'Award one mark for the dependent clause, one mark for both independent clauses, and one mark for the correct structure.',
      },
    ],
  },
  {
    id: 'sentence-types',
    title: 'Types of Sentences by Purpose',
    category: 'Grammar',
    description: 'Identify statements, questions, commands, exclamations, and wishes, then use them deliberately.',
    keywords: ['assertive', 'declarative', 'interrogative', 'imperative', 'exclamatory', 'optative', 'sentence functions', 'punctuation'],
    lesson: `
## Recognise what a sentence does

- A **declarative (assertive)** sentence states or denies something and usually ends with a full stop. “The shop is open.”
- An **interrogative** sentence asks a direct question. It often starts with a question word or auxiliary verb and ends with a question mark. “When does the shop close?”
- An **imperative** sentence gives an instruction, makes a request, or offers advice. It often begins with a base verb. The subject **you** is usually understood. “Please close the shop at six.”
- An **exclamatory** sentence expresses strong feeling or emphasis. It often begins with **what** or **how** and ends with an exclamation mark. “What a busy day it was!”
- An **optative** sentence, in traditional school grammar, expresses a wish, blessing, or prayer. It often begins with **may**. “May your first day go smoothly!”

## Use the words and their order

- **An exclamation mark can strengthen an imperative.** “Stop at the gate!” is an imperative because it gives an order. “What a tall gate that is!” is an exclamatory sentence.
- **Form and purpose sometimes differ.** “Could you hold the gate?” has interrogative form and works as a polite request. If a question asks you to name its grammatical form, choose interrogative.
- **An indirect question can sit inside a statement.** “I wonder when the shop closes.” is declarative overall and takes a full stop. The direct question “When does the shop close?” takes a question mark.
- **May** can introduce either a wish or a request for permission. “May the team reach home safely!” expresses a wish. “May the team leave now?” asks for permission.

## Transform a statement

Start with “The hall is bright.” To ask a yes-or-no question, move **is** before the subject. This gives “Is the hall bright?” To show surprise at the brightness, use **how**, followed by **bright**, then the subject and verb. This gives “How bright the hall is!”

A sentence can carry one label for structure and one for purpose. “Please wait until the doors open” is **complex** because it includes the dependent clause **until the doors open**. It is **imperative** because it asks the listener to wait.

> **Exam check** Read the task word carefully. For “change the type without changing the meaning,” preserve details such as time, person, and whether the sentence is positive or negative.
`,
    checks: [
      {
        id: 'types-declarative',
        prompt: 'What type is “The football team did not practise indoors”?',
        options: ['Interrogative', 'Imperative', 'Declarative', 'Optative'],
        answer: 2,
        explanation: 'The sentence states that something did not happen. A negative statement is still declarative.',
      },
      {
        id: 'types-imperative',
        prompt: 'What is the grammatical type of “Please return the keys before five”?',
        options: ['Imperative', 'Declarative', 'Interrogative', 'Exclamatory'],
        answer: 0,
        explanation: '“Return” is a base verb and the understood subject is “you”. The speaker asks the listener to take an action.',
      },
      {
        id: 'types-exclamation',
        prompt: 'Which sentence is exclamatory in form?',
        options: ['Close the window!', 'Did the wind break the branch?', 'The wind broke the branch.', 'What a powerful gust that was!'],
        answer: 3,
        explanation: '“What a powerful gust that was!” uses the exclamatory pattern “what + noun phrase + subject + verb”. “Close the window!” uses an imperative verb.',
      },
      {
        id: 'types-optative',
        prompt: 'Which sentence expresses a wish, making it optative in traditional school grammar?',
        options: ['May we meet the captain today?', 'May your team have a safe journey!', 'Please travel safely.', 'Your team has a long journey ahead.'],
        answer: 1,
        explanation: '“May your team have a safe journey!” expresses the speaker’s wish for a safe journey.',
      },
      {
        id: 'types-interrogative-form',
        prompt: 'What is the grammatical form of “Would you pass me the ruler?”',
        options: ['Exclamatory', 'Declarative', 'Interrogative', 'Imperative'],
        answer: 2,
        explanation: 'The auxiliary “would” comes before the subject “you”, which gives it interrogative form. In context, the speaker is making a polite request.',
      },
      {
        id: 'types-indirect-question',
        prompt: 'Which version correctly punctuates the statement that contains an indirect question?',
        options: ['I wonder where the bus stops.', 'I wonder where the bus stops?', 'Where does the bus stop.', 'I wonder where does the bus stop?'],
        answer: 0,
        explanation: '“I wonder” introduces a statement. The indirect question uses subject–verb order (“the bus stops”) and the full sentence ends with a full stop.',
      },
      {
        id: 'types-structure-purpose',
        prompt: 'Which pair describes “Leave your bags here while you collect your passes”?',
        options: ['Compound and imperative', 'Complex and imperative', 'Simple and interrogative', 'Complex and declarative'],
        answer: 1,
        explanation: '“Leave your bags here” gives an instruction. “While you collect your passes” is a dependent clause, so the sentence is complex.',
      },
    ],
    practice: [
      {
        id: 'types-change-forms',
        prompt: 'Rewrite “The garden is colourful” first as a direct yes-or-no question and then as an exclamatory sentence that starts with “How”.',
        marks: 2,
        answer: 'Is the garden colourful?\n\nHow colourful the garden is!',
        explanation: 'Award one mark for each complete sentence. Check the word order as well as the question mark and exclamation mark.',
      },
      {
        id: 'types-question-request',
        prompt: 'Write two ways of asking a friend to bring your notebook. Use an imperative with “please” in the first sentence and a polite interrogative in the second.',
        marks: 2,
        answer: 'Please bring my notebook.\n\nCould you bring my notebook, please?',
        explanation: 'Award one mark for a complete polite imperative and one mark for a complete grammatical question that makes the same request.',
      },
    ],
  },
  {
    id: 'reported-speech',
    title: 'Direct and Indirect Speech',
    category: 'Grammar',
    description: 'Punctuate dialogue and accurately report statements, questions, requests, and commands.',
    keywords: ['direct speech', 'indirect speech', 'reported speech', 'quotation marks', 'backshift', 'said', 'told', 'reported questions'],
    lesson: `
## Direct speech quotes a speaker’s words

Put the spoken words inside quotation marks. After a reporting clause such as **Maya said**, use a comma to introduce the quotation. When the reporting clause follows a quoted statement, use a comma inside the closing quotation mark. A question mark or exclamation mark stays inside the quote when it belongs to the spoken words.

- Maya said, “I have found my ID card.”
- “I have found my ID card,” Maya said.
- “Have you seen my ID card?” Maya asked.

## Report a statement in four steps

On Monday, Maya said, “I can collect my ID card here tomorrow.” Imagine reporting this on Wednesday from another place.

1. Begin with the speaker and a reporting verb. **Maya said that** introduces the statement. **That** is often optional.
2. Adjust pronouns to keep the same people and possessions. **I** becomes **she**, and **my** becomes **her**.
3. Check tense and modals. **Can** commonly becomes **could** after a past reporting verb.
4. Change time and place expressions where they would point to the wrong time or place. Here **here** becomes **there**, and **tomorrow** becomes **the next day**.

The finished report is “Maya said that she could collect her ID card there the next day.”

## Common backshifts after a past reporting verb

- **Present simple** changes from **write** or **writes** to **wrote**.
- **Present continuous** changes **am writing**, **is writing**, or **are writing** to **was writing** or **were writing**.
- **Present perfect** changes **have written** or **has written** to **had written**.
- **Past simple** changes from **wrote** to **had written**.
- **Will** commonly changes to **would**, and **can** commonly changes to **could**.
- **Past perfect** stays in its original form, such as **had written**.

Backshift depends on the reporting context. A general truth can keep the present tense, as in “The teacher explained that a triangle has three sides.” With a present reporting verb such as **says**, backshift is usually unnecessary. Time and place words can stay when the reporter still shares their original reference. “I will send it today” can become “She said she would send it today” when both speakers mean the same day.

## Report questions, requests, and instructions

- **Yes-or-no question.** Use **if** or **whether** and then the subject and verb. Ravi asked Anu, “Are you ready?” Report this as **Ravi asked Anu whether she was ready.**
- **Question with a question word.** Keep the question word and use statement word order. Ravi asked Anu, “Where did you park?” Report this as **Ravi asked Anu where she had parked.**
- **Request.** Use **asked** with the listener and **to** plus the verb. Ravi said to Anu, “Please wait outside.” Report this as **Ravi asked Anu to wait outside.**
- **Negative instruction.** Use **told** with the listener and **not to** plus the verb. Ravi said to Anu, “Do not open the gate.” Report this as **Ravi told Anu not to open the gate.**

An embedded question uses statement word order. The **did** used to form “Where did you park?” disappears, and the main verb carries the tense in “where she had parked”. A whole sentence that reports a question usually ends with a full stop.

Use **said that she was ready** or **said to me that she was ready**. With **told**, name the listener, as in **told me that she was ready**.

> **Exam check** Identify the original speaker, listener, time, and place before rewriting. Read the finished sentence to check that words such as **she**, **there**, and **the following day** still point to the right person, place, and time.
`,
    checks: [
      {
        id: 'speech-punctuate',
        prompt: 'Which version correctly punctuates this direct question and its reporting clause?',
        options: ['“Where is the spare key,” asked Noor?', '“Where is the spare key”? Asked Noor.', '“Where is the spare key?” Asked Noor.', '“Where is the spare key?” asked Noor.'],
        answer: 3,
        explanation: 'The question mark belongs to the spoken words, so it goes inside the quotation marks. The reporting verb “asked” continues the sentence in lowercase.',
      },
      {
        id: 'speech-pronoun-time',
        prompt: 'On Monday, Saira said, “I will hand in my work tomorrow.” Which version reports her words from a later day?',
        options: [
          'Saira said that I would hand in my work tomorrow.',
          'Saira said that she would hand in her work the next day.',
          'Saira said that she had handed in her work the day before.',
          'Saira told that she will hand in her work the next day.',
        ],
        answer: 1,
        explanation: 'The report keeps Saira as the person who will hand in the work and keeps the reference to Tuesday through “the next day”. “Will” backshifts to “would”.',
      },
      {
        id: 'speech-yes-no',
        prompt: 'Arun asked Leena, “Are you coming with us?” Which report preserves the question in standard indirect speech?',
        options: [
          'Arun asked Leena was she coming with them.',
          'Arun asked Leena that she was coming with them.',
          'Arun asked Leena whether she was coming with them.',
          'Arun asked Leena whether was she coming with them.',
        ],
        answer: 2,
        explanation: 'Introduce a reported yes-or-no question with “whether” or “if”, then use subject–verb order, as in “she was coming”.',
      },
      {
        id: 'speech-wh-question',
        prompt: 'Tina asked Kabir, “Why did you leave early?” Which option correctly reports the question?',
        options: [
          'Tina asked Kabir why he had left early.',
          'Tina asked Kabir why had he left early.',
          'Tina asked Kabir whether he had left early.',
          'Tina asked Kabir why did he leave early.',
        ],
        answer: 0,
        explanation: 'Keep “why”, place the subject “he” first in the reported clause, and use “had left” for the usual backshift of “left”.',
      },
      {
        id: 'speech-negative-command',
        prompt: 'The guard said to the visitors, “Do not touch the glass.” Which report keeps the instruction?',
        options: [
          'The guard said the visitors not touch the glass.',
          'The guard asked the visitors whether they had touched the glass.',
          'The guard told the visitors to touch the glass.',
          'The guard told the visitors not to touch the glass.',
        ],
        answer: 3,
        explanation: 'A negative instruction can be reported with “told”, followed by the listener and “not to” plus the verb.',
      },
      {
        id: 'speech-general-truth',
        prompt: 'Which report can keep the original present tense because the sentence states a general truth?',
        options: [
          'The coach said that yesterday’s match is already over.',
          'The maths teacher explained that a hexagon has six sides.',
          'Nina said that she writes the note yesterday.',
          'Aman explained that he is in Class 5 last year.',
        ],
        answer: 1,
        explanation: 'A hexagon still has six sides when the statement is reported, so the present tense is appropriate.',
      },
      {
        id: 'speech-reporting-verb',
        prompt: 'Which sentence correctly uses the reporting verb “told”?',
        options: ['Nila told me that the window was open.', 'Nila told that the window was open.', 'Nila told to me that the window was open.', 'Nila told the window was open to me.'],
        answer: 0,
        explanation: 'In this pattern, “told” takes a listener directly. “Me” comes immediately after the verb and before the reported statement.',
      },
    ],
    practice: [
      {
        id: 'speech-transform-statement',
        prompt: 'At the library on Monday, Ved said, “I have left my notebook here.” Report his words on Wednesday from a different place. Use a past reporting verb and the usual backshift.',
        marks: 3,
        answer: 'Ved said that he had left his notebook there.',
        explanation: 'Award one mark for “he” and “his”, one for “had left”, and one for “there” in a complete reported sentence. “That” is optional.',
      },
      {
        id: 'speech-transform-request-question',
        prompt: 'Rewrite both lines in indirect speech. Mira asked Kiran, “When will you return?” Then Mira said to Kiran, “Please call me first.”',
        marks: 4,
        answer: 'Mira asked Kiran when Kiran would return. Then Mira asked Kiran to call her first.',
        explanation: 'For the question, give one mark for “when” with statement word order and one for changing “will” to “would” while keeping Kiran as the subject. For the request, give one mark for “asked Kiran to call” and one for “her” referring to Mira.',
      },
    ],
  },
  {
    id: 'active-passive-voice',
    title: 'Active and Passive Voice',
    category: 'Grammar',
    description: 'Transform sentences in both directions while preserving tense, meaning, and agreement.',
    keywords: ['active voice', 'passive voice', 'voices', 'transitive verb', 'intransitive verb', 'past participle', 'agent', 'voice transformation'],
    lesson: `
## Track who does the action

In **active voice**, the subject performs the action. “The eco club planted six trees.” In **passive voice**, the subject receives the action. “Six trees were planted by the eco club.” The former object, **six trees**, now controls verb agreement. The **by** phrase names the agent, or doer.

## Change active to passive while preserving tense

Start with “The volunteers **are sorting** the books.” Identify the object **the books** and move it to subject position. Preserve the present continuous with **are being**, then use the past participle **sorted**. Add the agent if the reader needs it. The result is “The books **are being sorted** by the volunteers.”

Read from each active verb form to the corresponding passive form. In each passive example, **the forms** is the new subject.

- **Present simple** changes **checks** to **The forms are checked**. Use **am**, **is**, or **are** with the past participle.
- **Past simple** changes **checked** to **The forms were checked**. Use **was** or **were** with the past participle.
- **Present continuous** changes **is checking** to **The forms are being checked**. Use **am**, **is**, or **are**, then **being** and the past participle.
- **Past continuous** changes **was checking** to **The forms were being checked**. Use **was** or **were**, then **being** and the past participle.
- **Present perfect** changes **has checked** to **The forms have been checked**. Use **has** or **have**, then **been** and the past participle.
- **Past perfect** changes **had checked** to **The forms had been checked**. Use **had been** with the past participle.
- With **will** or a modal such as **must**, keep it and add **be** and the past participle. **Will check** becomes **The forms will be checked**. **Must check** becomes **The forms must be checked**.

Use the past participle, including irregular forms such as **written**, **taken**, **broken**, and **given**. Change pronoun case when a pronoun changes position. “They invited him” becomes “He was invited by them.”

## Choose the subject and agent deliberately

- **No direct object** In “The train arrived,” **arrived** has no object, so this sentence has no ordinary passive equivalent. A time phrase in “The train arrived at noon” supplies time and cannot become the passive subject of **arrive**.
- **Two objects** “The librarian gave Rina a badge” allows “Rina was given a badge by the librarian” and “A badge was given to Rina by the librarian.” The new subject determines what comes first.
- **Optional agent** In “The window was scratched,” the writer may be unable to identify the doer. In a transformation, keep a named agent when removing it would lose information the question asks you to preserve.
- **State or passive action** “The milk was cold” describes the milk through a linking verb and adjective. “The milk was spilled” contains a passive verb with a past participle.

## Change passive to active

Start with “The repairs will be finished by the caretaker.” Move **the caretaker** to subject position and **the repairs** after the verb. Keep **will** and restore the active base form **finish**. The result is “The caretaker will finish the repairs.” If the passive sentence omits the agent, an active version needs a context-supported subject or a general word like **someone**.

> **Exam check** Reread each transformation for tense, subject–verb agreement, and meaning. Keep negatives, modals, times, and any named doer the prompt asks you to preserve.
`,
    checks: [
      {
        id: 'voice-identify',
        prompt: 'Which sentence is in the passive voice?',
        options: ['The mechanic repaired the bicycle.', 'The bicycle was rusty.', 'The bicycle was repaired by the mechanic.', 'The mechanic was repairing the bicycle.'],
        answer: 2,
        explanation: '“The bicycle” receives the action, and “was repaired” combines a form of “be” with the past participle.',
      },
      {
        id: 'voice-simple-past',
        prompt: 'Choose the passive version of “The pupils drew two maps.”',
        options: ['Two maps were drawn by the pupils.', 'Two maps was drawn by the pupils.', 'Two maps are drawn by the pupils.', 'Two maps were drew by the pupils.'],
        answer: 0,
        explanation: 'The plural subject “two maps” takes “were” in the simple past, and the past participle of “draw” is “drawn”.',
      },
      {
        id: 'voice-continuous',
        prompt: 'Choose the passive version of “The crew is testing the lights.”',
        options: ['The lights are tested by the crew.', 'The lights were being tested by the crew.', 'The lights is being tested by the crew.', 'The lights are being tested by the crew.'],
        answer: 3,
        explanation: '“Are being tested” keeps the present continuous and agrees with the plural subject “the lights”.',
      },
      {
        id: 'voice-present-perfect',
        prompt: 'Choose the passive version of “Jai has written the invitation.”',
        options: [
          'The invitation was written by Jai.',
          'The invitation has been written by Jai.',
          'The invitation has written by Jai.',
          'The invitation has been wrote by Jai.',
        ],
        answer: 1,
        explanation: 'The present perfect passive uses “has been” and the past participle “written”.',
      },
      {
        id: 'voice-intransitive',
        prompt: 'Which sentence has no ordinary passive equivalent because its verb has no object?',
        options: ['The chef chopped the onions.', 'A builder fixed the roof.', 'The children laughed loudly.', 'The taxi carried three passengers.'],
        answer: 2,
        explanation: '“Laughed” has no object in this sentence. “Loudly” is an adverb that describes how the children laughed.',
      },
      {
        id: 'voice-modal-negative',
        prompt: 'Choose the passive version of “Visitors must not move the chairs.”',
        options: [
          'The chairs must not be moved by visitors.',
          'The chairs must be moved by visitors.',
          'The chairs are not moving the visitors.',
          'The chairs must not moved by visitors.',
        ],
        answer: 0,
        explanation: 'Keep “must not” to preserve the prohibition, then add “be” and the past participle “moved”.',
      },
      {
        id: 'voice-back-to-active',
        prompt: 'Choose the active version of “The trophy will be presented by the principal after lunch.”',
        options: [
          'The principal presented the trophy after lunch.',
          'The trophy will present the principal after lunch.',
          'The principal will be presented with the trophy after lunch.',
          'The principal will present the trophy after lunch.',
        ],
        answer: 3,
        explanation: 'The principal is the doer and becomes the active subject. “Will present” preserves the future time, and “after lunch” stays in the sentence.',
      },
    ],
    practice: [
      {
        id: 'voice-two-objects',
        prompt: 'Rewrite “The coach gave Tara a certificate” in two passive versions. Begin one with “Tara” and the other with “A certificate”. Keep the doer in both.',
        marks: 4,
        answer: 'Tara was given a certificate by the coach.\n\nA certificate was given to Tara by the coach.',
        explanation: 'For each version, award one mark for the correct subject and “was given”, and one mark for preserving who gave the certificate and who received it.',
      },
      {
        id: 'voice-preserve-aspect',
        prompt: 'Change “The notice was being painted by the caretaker when the bell rang” to active voice. Keep both actions and the timing.',
        marks: 3,
        answer: 'The caretaker was painting the notice when the bell rang.',
        explanation: 'Award one mark for making the caretaker the subject, one for “was painting the notice” in the past continuous, and one for keeping the timing clause.',
      },
    ],
  },
];
