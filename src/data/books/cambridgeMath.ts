import { Book } from '../../types';

export const cambridgeMathBook: Book = {
  id: 'book-math-stage7',
  subject: 'MATH',
  title: 'Cambridge Lower Secondary Mathematics Stage 7',
  authors: ['Alastair Duncombe', 'Belle Cottingham', 'Rob Ellis', 'Amanda George', 'Brian Speed'],
  edition: 'Standard Edition',
  coverColor: '#00a60e',
  description: 'Develop rigorous mathematical fluency in integers, powers, index laws, algebraic modeling, equations, and problem-solving for Cambridge Stage 7.',
  chapters: [
    {
      id: 'ch-math-1',
      bookId: 'book-math-stage7',
      chapterNumber: 1,
      title: 'Integers, Powers, and Roots',
      description: 'Master prime factor decomposition, Venn diagram techniques for HCF and LCM, squares, cubes, radicals, and positive integer index laws.',
      topics: [
        {
          id: 'top-math-1-1',
          chapterId: 'ch-math-1',
          topicNumber: '1.1',
          title: 'Highest Common Factor (HCF) and Lowest Common Multiple (LCM)',
          lessonMarkdown: `
# 1.1 Highest Common Factor (HCF) and Lowest Common Multiple (LCM)

In Cambridge Stage 7, you will use **prime factor decomposition** to find the HCF and LCM of two or three numbers efficiently.

---

### Step 1: Prime Factor Trees
Every composite number can be uniquely expressed as a product of prime factors.
- Prime factorisation of $24$:
  $$24 = 2 \\times 2 \\times 2 \\times 3 = 2^3 \\times 3$$
- Prime factorisation of $36$:
  $$36 = 2 \\times 2 \\times 3 \\times 3 = 2^2 \\times 3^2$$

---

### Step 2: Finding HCF & LCM from Index Form

| Metric | Rule | Calculation for $24$ and $36$ |
| :--- | :--- | :--- |
| **Highest Common Factor (HCF)** | Take the **lowest power** of common prime factors. | $\\text{HCF} = 2^2 \\times 3^1 = 4 \\times 3 = 12$ |
| **Lowest Common Multiple (LCM)** | Take the **highest power** of all prime factors present. | $\\text{LCM} = 2^3 \\times 3^2 = 8 \\times 9 = 72$ |

---

### Key Checkpoint Relationship:
For any two positive integers $A$ and $B$:
$$A \\times B = \\text{HCF}(A, B) \\times \\text{LCM}(A, B)$$
Check: $24 \\times 36 = 864$ and $12 \\times 72 = 864$. $\\checkmark$
`,
          questions: [
            {
              id: 'q-math-1-1-1',
              topicId: 'top-math-1-1',
              type: 'NUMERIC_INPUT',
              questionText: 'Find the **Highest Common Factor (HCF)** of $36$ and $48$.',
              correctAnswer: '12',
              acceptedAnswers: ['12'],
              hints: [
                'First, write both numbers as products of their prime factors: $36 = 2^2 \\times 3^2$, $48 = 2^4 \\times 3^1$.',
                'Identify common prime bases ($2$ and $3$) and take their lowest powers: $2^2$ and $3^1$.',
                'Calculate: $2^2 \\times 3 = 4 \\times 3 = 12$.'
              ],
              explanation: 'The prime factorisations are $36 = 2^2 \\times 3^2$ and $48 = 2^4 \\times 3^1$. The HCF is $2^{\\min(2,4)} \\times 3^{\\min(2,1)} = 2^2 \\times 3 = 12$.',
              difficulty: 'EASY'
            },
            {
              id: 'q-math-1-1-2',
              topicId: 'top-math-1-1',
              type: 'NUMERIC_INPUT',
              questionText: 'Find the **Lowest Common Multiple (LCM)** of $12$ and $18$.',
              correctAnswer: '36',
              acceptedAnswers: ['36'],
              hints: [
                'List multiples of 18: $18, 36, 54, 72\\dots$',
                'Check which is the smallest multiple divisible by 12: $18 \\div 12 = 1.5$ (no), $36 \\div 12 = 3$ (yes!).',
                'Alternatively, $12 = 2^2 \\times 3$ and $18 = 2 \\times 3^2$. The LCM is $2^2 \\times 3^2 = 4 \\times 9 = 36$.'
              ],
              explanation: 'Multiples of 18: 18, 36, 54... Multiples of 12: 12, 24, 36... The lowest common multiple is 36.',
              difficulty: 'EASY'
            },
            {
              id: 'q-math-1-1-3',
              topicId: 'top-math-1-1',
              type: 'MCQ',
              questionText: 'Two lighthouses flash their beacon lights simultaneously at 20:00. Light A flashes every $15$ seconds, and Light B flashes every $20$ seconds. How many seconds will elapse before they flash simultaneously again?',
              options: [
                '$35$ seconds',
                '$60$ seconds',
                '$120$ seconds',
                '$300$ seconds'
              ],
              correctAnswer: '$60$ seconds',
              hints: [
                'This real-world problem requires finding the Lowest Common Multiple (LCM) of 15 and 20.',
                'Prime factorisation: $15 = 3 \\times 5$ and $20 = 2^2 \\times 5$.',
                '$\\text{LCM}(15, 20) = 2^2 \\times 3 \\times 5 = 4 \\times 15 = 60$.'
              ],
              explanation: 'Because Light A flashes every 15s and Light B every 20s, the time until they next flash together is $\\text{LCM}(15, 20) = 60$ seconds (or exactly 1 minute).',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-math-1-1-4',
              topicId: 'top-math-1-1',
              type: 'NUMERIC_INPUT',
              questionText: 'Given that the HCF of two numbers $A$ and $B$ is $6$, and their product $A \\times B = 540$, what is their **LCM**?',
              correctAnswer: '90',
              acceptedAnswers: ['90'],
              hints: [
                'Recall the fundamental theorem: $A \\times B = \\text{HCF} \\times \\text{LCM}$.',
                'Substitute the values: $540 = 6 \\times \\text{LCM}$.',
                'Divide $540$ by $6$: $540 \\div 6 = 90$.'
              ],
              explanation: 'Using the property $\\text{LCM} = \\frac{A \\times B}{\\text{HCF}} = \\frac{540}{6} = 90$.',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        },
        {
          id: 'top-math-1-2',
          chapterId: 'ch-math-1',
          topicNumber: '1.2',
          title: 'Square Roots, Cube Roots, and Index Laws',
          lessonMarkdown: `
# 1.2 Squares, Cubes, Roots, and Laws of Indices

Understanding powers (indices) and roots is foundational for algebraic manipulation.

---

### 1. Squares and Square Roots:
- A **square number** is the result of multiplying an integer by itself:
  $$7^2 = 7 \\times 7 = 49 \\implies \\sqrt{49} = 7$$
- Important Stage 7 square numbers to memorise:
  $$11^2 = 121, \\quad 12^2 = 144, \\quad 13^2 = 169, \\quad 14^2 = 196, \\quad 15^2 = 225$$

---

### 2. Cubes and Cube Roots:
- A **cube number** is the result of multiplying a number by itself three times:
  $$2^3 = 8, \\quad 3^3 = 27, \\quad 4^3 = 64, \\quad 5^3 = 125$$
- The inverse operation is the **cube root** ($\\sqrt[3]{\\phantom{x}}$):
  $$\\sqrt[3]{125} = 5 \\quad \\text{because} \\quad 5 \\times 5 \\times 5 = 125$$

---

### 3. Cambridge Index Laws (Multiplication & Division):
For any base $a$ and positive integer indices $m, n$:
1. **Multiplication Rule** (add indices):
   $$a^m \\times a^n = a^{m + n}$$
   *Example*: $3^4 \\times 3^2 = 3^{4+2} = 3^6$
2. **Division Rule** (subtract indices):
   $$\\frac{a^m}{a^n} = a^{m - n} \\quad (m > n, a \\neq 0)$$
   *Example*: $\\frac{5^7}{5^3} = 5^{7-3} = 5^4$
3. **Zero Index Law**:
   $$a^0 = 1 \\quad (a \\neq 0)$$
`,
          questions: [
            {
              id: 'q-math-1-2-1',
              topicId: 'top-math-1-2',
              type: 'NUMERIC_INPUT',
              questionText: 'Calculate the value of: $\\sqrt{144} + \\sqrt[3]{64}$',
              correctAnswer: '16',
              acceptedAnswers: ['16'],
              hints: [
                'Find $\\sqrt{144}$: Which number multiplied by itself equals $144$? ($12 \\times 12 = 144$).',
                'Find $\\sqrt[3]{64}$: Which number multiplied by itself 3 times equals $64$? ($4 \\times 4 \\times 4 = 64$).',
                'Add the two results: $12 + 4 = 16$.'
              ],
              explanation: '$\\sqrt{144} = 12$ and $\\sqrt[3]{64} = 4$. Sum: $12 + 4 = 16$.',
              difficulty: 'EASY'
            },
            {
              id: 'q-math-1-2-2',
              topicId: 'top-math-1-2',
              type: 'MCQ',
              questionText: 'Simplify the expression using the index laws: $\\frac{7^8 \\times 7^3}{7^6}$',
              options: [
                '$7^4$',
                '$7^5$',
                '$7^7$',
                '$7^{17}$'
              ],
              correctAnswer: '$7^5$',
              hints: [
                'First simplify the numerator using $a^m \\times a^n = a^{m+n}$: $7^8 \\times 7^3 = 7^{8+3} = 7^{11}$.',
                'Next apply the division rule $\\frac{a^m}{a^n} = a^{m-n}$: $\\frac{7^{11}}{7^6} = 7^{11-6}$.',
                '$11 - 6 = 5$, giving $7^5$.'
              ],
              explanation: 'Numerator: $7^{8+3} = 7^{11}$. Division: $7^{11-6} = 7^5$.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-math-1-2-3',
              topicId: 'top-math-1-2',
              type: 'NUMERIC_INPUT',
              questionText: 'Evaluate the expression: $9^0 + 2^4$',
              correctAnswer: '17',
              acceptedAnswers: ['17'],
              hints: [
                'Recall the zero index rule: Any non-zero number to the power of zero equals 1 ($9^0 = 1$).',
                'Calculate $2^4 = 2 \\times 2 \\times 2 \\times 2 = 16$.',
                'Sum: $1 + 16 = 17$.'
              ],
              explanation: '$9^0 = 1$ and $2^4 = 16$. Therefore, $1 + 16 = 17$.',
              difficulty: 'EASY'
            },
            {
              id: 'q-math-1-2-4',
              topicId: 'top-math-1-2',
              type: 'MCQ',
              questionText: 'A square field has an area of $225\\text{ m}^2$. What is the **perimeter** of the field in metres?',
              options: [
                '$15\\text{ m}$',
                '$30\\text{ m}$',
                '$60\\text{ m}$',
                '$75\\text{ m}$'
              ],
              correctAnswer: '$60\\text{ m}$',
              hints: [
                'Area of a square $= s^2 = 225\\text{ m}^2$.',
                'Side length $s = \\sqrt{225} = 15\\text{ m}$.',
                'Perimeter of a square $= 4 \\times s = 4 \\times 15 = 60\\text{ m}$.'
              ],
              explanation: 'Side length $s = \\sqrt{225} = 15\\text{ m}$. Perimeter $= 4 \\times 15\\text{ m} = 60\\text{ m}$.',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        }
      ]
    },
    {
      id: 'ch-math-2',
      bookId: 'book-math-stage7',
      chapterNumber: 2,
      title: 'Algebraic Expressions, Formulae, and Equations',
      description: 'Formulate expressions, simplify by collecting like terms, expand single brackets, substitute into formulae, and solve linear equations.',
      topics: [
        {
          id: 'top-math-2-1',
          chapterId: 'ch-math-2',
          topicNumber: '2.1',
          title: 'Writing Expressions and Simplifying by Collecting Like Terms',
          lessonMarkdown: `
# 2.1 Simplifying Algebraic Expressions & Like Terms

Algebra is the language of generalisation in mathematics.

---

### What are Like Terms?
- **Like terms** are terms that contain the exact same variable(s) raised to the exact same powers.
  - $5x$ and $-2x$ are **like terms**.
  - $4xy$ and $7yx$ are **like terms** (because order of multiplication does not matter).
  - $3x^2$ and $5x$ are **unlike terms** (powers are different).
  - $6a$ and $6b$ are **unlike terms** (variables are different).

---

### Rules for Collecting Like Terms:
When simplifying, group the like terms together, making sure to keep the sign directly in front of each term:

**Worked Example**:
Simplify: $5x + 3y - 2x + 7y + 4$
1. Group $x$ terms: $(5x - 2x) = 3x$
2. Group $y$ terms: $(+3y + 7y) = +10y$
3. Constant term: $+4$
4. Combined result:
   $$3x + 10y + 4$$

---

### Expanding Brackets:
Using the distributive law: $a(b + c) = ab + ac$
*Example*: $4(2x - 3) = 4 \\times 2x - 4 \\times 3 = 8x - 12$.
`,
          questions: [
            {
              id: 'q-math-2-1-1',
              topicId: 'top-math-2-1',
              type: 'MCQ',
              questionText: 'Simplify fully by collecting like terms: $7a + 4b - 3a + 5b$',
              options: [
                '$4a + 9b$',
                '$10a + 9b$',
                '$4a - b$',
                '$13ab$'
              ],
              correctAnswer: '$4a + 9b$',
              hints: [
                'Group the $a$ terms together: $7a - 3a$.',
                'Group the $b$ terms together: $+4b + 5b$.',
                '$7a - 3a = 4a$, and $4b + 5b = 9b$. Result: $4a + 9b$.'
              ],
              explanation: 'Group $a$ terms: $7a - 3a = 4a$. Group $b$ terms: $4b + 5b = 9b$. Together: $4a + 9b$.',
              difficulty: 'EASY'
            },
            {
              id: 'q-math-2-1-2',
              topicId: 'top-math-2-1',
              type: 'MCQ',
              questionText: 'Expand the bracket: $3(4x - 5)$',
              options: [
                '$12x - 5$',
                '$12x - 15$',
                '$7x - 15$',
                '$12x + 15$'
              ],
              correctAnswer: '$12x - 15$',
              hints: [
                'Multiply the number outside the bracket by every term inside.',
                '$3 \\times 4x = 12x$.',
                '$3 \\times (-5) = -15$.'
              ],
              explanation: 'By the distributive property, $3 \\times 4x = 12x$ and $3 \\times (-5) = -15$, yielding $12x - 15$.',
              difficulty: 'EASY'
            },
            {
              id: 'q-math-2-1-3',
              topicId: 'top-math-2-1',
              type: 'FILL_IN_THE_BLANK',
              questionText: 'Write the algebraic expression for: *"Three more than five times a number $n$"*. (Format without spaces, e.g. 5n+3)',
              correctAnswer: '5n+3',
              acceptedAnswers: ['5n+3', '5n + 3', '3+5n', '3 + 5n'],
              hints: [
                '"Five times a number $n$" is written as $5n$.',
                '"Three more than" means adding $3$.',
                'Combine them: $5n + 3$.'
              ],
              explanation: 'Five times $n$ is $5n$, and adding 3 gives $5n + 3$.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-math-2-1-4',
              topicId: 'top-math-2-1',
              type: 'MCQ',
              questionText: 'Expand and simplify: $2(3x + 4) + 3(2x - 1)$',
              options: [
                '$12x + 5$',
                '$12x + 11$',
                '$6x + 7$',
                '$10x + 7$'
              ],
              correctAnswer: '$12x + 5$',
              hints: [
                'Expand first bracket: $2(3x + 4) = 6x + 8$.',
                'Expand second bracket: $3(2x - 1) = 6x - 3$.',
                'Add like terms: $(6x + 6x) + (8 - 3) = 12x + 5$.'
              ],
              explanation: '$2(3x + 4) + 3(2x - 1) = 6x + 8 + 6x - 3 = (6x + 6x) + (8 - 3) = 12x + 5$.',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        },
        {
          id: 'top-math-2-2',
          chapterId: 'ch-math-2',
          topicNumber: '2.2',
          title: 'Solving Linear Equations with One Variable',
          lessonMarkdown: `
# 2.2 Solving Linear Equations

An equation is a mathematical statement showing that two expressions are equal. Solving an equation means finding the value of the unknown variable that makes the statement true.

---

### The Golden Rule of Equation Solving:
**Whatever inverse operation you apply to one side of the equation, you MUST apply to the other side to keep it balanced.**

---

### Step-by-Step Inverse Operations:

1. **Two-Step Equations**:
   $$3x + 7 = 22$$
   - Subtract $7$ from both sides:
     $$3x = 22 - 7 \\implies 3x = 15$$
   - Divide both sides by $3$:
     $$x = \\frac{15}{3} = 5$$

2. **Equations with Brackets**:
   $$4(x - 3) = 28$$
   - Method A (Divide first):
     $$x - 3 = \\frac{28}{4} = 7 \\implies x = 7 + 3 = 10$$
   - Method B (Expand first):
     $$4x - 12 = 28 \\implies 4x = 40 \\implies x = 10$$

---

### Checking Your Answer:
Substitute your solution back into the original equation:
$$4(10 - 3) = 4(7) = 28 \\quad \\checkmark$$
`,
          questions: [
            {
              id: 'q-math-2-2-1',
              topicId: 'top-math-2-2',
              type: 'NUMERIC_INPUT',
              questionText: 'Solve for $x$: $$5x - 8 = 27$$',
              correctAnswer: '7',
              acceptedAnswers: ['7', 'x=7'],
              hints: [
                'Add $8$ to both sides: $5x = 27 + 8$.',
                'Calculate the right side: $27 + 8 = 35$.',
                'Divide both sides by $5$: $x = 35 \\div 5 = 7$.'
              ],
              explanation: '$5x - 8 = 27 \\implies 5x = 35 \\implies x = 7$. Verification: $5(7) - 8 = 35 - 8 = 27$.',
              difficulty: 'EASY'
            },
            {
              id: 'q-math-2-2-2',
              topicId: 'top-math-2-2',
              type: 'NUMERIC_INPUT',
              questionText: 'Solve for $y$: $$4(y - 3) = 28$$',
              correctAnswer: '10',
              acceptedAnswers: ['10', 'y=10'],
              hints: [
                'Divide both sides by 4: $y - 3 = 28 \\div 4$.',
                '$y - 3 = 7$.',
                'Add $3$ to both sides: $y = 7 + 3 = 10$.'
              ],
              explanation: 'Dividing both sides by $4$: $y - 3 = 7 \\implies y = 7 + 3 = 10$.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-math-2-2-3',
              topicId: 'top-math-2-2',
              type: 'NUMERIC_INPUT',
              questionText: 'Solve for $p$: $$\\frac{p + 5}{3} = 6$$',
              correctAnswer: '13',
              acceptedAnswers: ['13', 'p=13'],
              hints: [
                'Multiply both sides of the equation by $3$ to eliminate the fraction.',
                '$p + 5 = 6 \\times 3 = 18$.',
                'Subtract $5$ from both sides: $p = 18 - 5 = 13$.'
              ],
              explanation: 'Multiplying by 3: $p + 5 = 18$. Subtracting 5: $p = 13$.',
              difficulty: 'MEDIUM'
            },
            {
              id: 'q-math-2-2-4',
              topicId: 'top-math-2-2',
              type: 'NUMERIC_INPUT',
              questionText: 'Solve for $m$: $$7m + 4 = 3m + 28$$',
              correctAnswer: '6',
              acceptedAnswers: ['6', 'm=6'],
              hints: [
                'Subtract $3m$ from both sides to collect variables on the left: $4m + 4 = 28$.',
                'Subtract $4$ from both sides: $4m = 24$.',
                'Divide by $4$: $m = 24 \\div 4 = 6$.'
              ],
              explanation: '$7m - 3m = 28 - 4 \\implies 4m = 24 \\implies m = 6$. Check: $7(6)+4=46$ and $3(6)+28=46$.',
              difficulty: 'CHECKPOINT_CHALLENGE'
            }
          ]
        }
      ]
    }
  ]
};
