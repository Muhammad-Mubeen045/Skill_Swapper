import type { Subject } from "../questions/types";

export type Lesson = {
  id: string;
  subject: Exclude<Subject, "Other">;
  unit: string;
  outcome: string;
  level: "School" | "College" | "University";
  title: string;
  mistake: string;
  task: string;
  choices: string[];
  correct: number;
  feedback: string[];
  hint: string;
  urdu: string;
  why: string;
  reasons: string[];
  reason: number;
  rule: string;
  tests: {
    prompt: string;
    answers: string[];
    correct: number;
    explain: string;
  }[];
  goal: string;
};

export const lessons: Lesson[] = [
  {
    id: "pizza",
    subject: "Mathematics",
    level: "School",
    title: "Comparing fractions",
    unit: "Number sense",
    outcome:
      "Compare unit fractions by cutting two equal wholes into different numbers of parts.",
    mistake: "Surely ⅛ is bigger than ¼. Eight is bigger than four!",
    task: "Give Pip one slice twice as big as ⅛. How many equal slices should we cut?",
    choices: ["2 slices", "4 slices", "8 slices"],
    correct: 1,
    feedback: [
      "That’s half the pizza, four times the original slice. Try a smaller piece.",
      "Two eighths fit exactly inside one quarter.",
      "We started with eight. Can you give each slice more room?",
    ],
    hint: "Keep the pizza the same size. Join two neighbouring slices into one.",
    urdu: "Pizza utna hi bara hai. Do saath walay tukray mila kar aik bana do.",
    why: "Why did cutting fewer slices give me more pizza in one slice?",
    reasons: [
      "The pizza itself grew.",
      "Four is a bigger number than eight.",
      "The same pizza is shared among fewer slices.",
    ],
    reason: 2,
    rule: "For the same whole, a larger bottom number means a smaller single equal piece.",
    tests: [
      {
        prompt:
          "I cut two identical rotis into thirds and sixths. Is one sixth bigger?",
        answers: ["Yes, take ⅙.", "No, take ⅓.", "They’re equal."],
        correct: 1,
        explain: "Two sixths make a third. One third is twice as much.",
      },
      {
        prompt:
          "I want the smaller piece of two equal chocolate bars. Should I take ⅕?",
        answers: ["Yes, ⅕ is smaller than ⅓.", "No, take ⅓."],
        correct: 0,
        explain:
          "A fifth splits the same bar between more people, so each share is smaller.",
      },
      {
        prompt:
          "I traded ¼ of a cake for two eighths of the same cake. Did I gain cake?",
        answers: ["Yes.", "I lost cake.", "It’s the same amount."],
        correct: 2,
        explain:
          "Cutting a quarter in half gives two eighths. Nothing is added or lost.",
      },
    ],
    goal: "Can we draw two equal wholes and compare their unit fractions?",
  },
  {
    id: "loops",
    subject: "Programming",
    level: "College",
    title: "Python loops and range",
    unit: "Python",
    outcome: "Trace a loop and predict exactly where the output stops.",
    mistake: "I wrote range(1, 4) in Python. Why didn’t it print 4?",
    task: "Change the stop value so Pip prints 1, 2, 3 and 4 exactly once.",
    choices: ["Stop at 3", "Stop at 4", "Stop at 5"],
    correct: 2,
    feedback: [
      "We only printed 1 and 2. Move the stop further along.",
      "That still stops just before 4. Watch the output.",
      "Four is printed, then the loop stops before 5.",
    ],
    hint: "The stop value is the first number you leave out when counting up by one.",
    urdu: "Jis number par range rukti hai, woh khud print nahi hota.",
    why: "How do I know which numbers Python will give me?",
    reasons: [
      "Start is included. Stop is left out.",
      "Both ends are included.",
      "Only the stop value is printed.",
    ],
    reason: 0,
    rule: "Python’s range starts at the first value and excludes the stop value.",
    tests: [
      {
        prompt: "I think range(2, 5) gives me four numbers. What comes out?",
        answers: ["2, 3, 4, 5", "3, 4, 5", "2, 3, 4"],
        correct: 2,
        explain: "Start at 2 and stop before 5. That’s three numbers.",
      },
      {
        prompt: "I need five turns starting at 0. Which range works?",
        answers: ["range(0, 5)", "range(0, 4)", "range(1, 5)"],
        correct: 0,
        explain: "0, 1, 2, 3 and 4 give five turns.",
      },
      {
        prompt: "Does range(4, 4) give me one turn?",
        answers: ["Yes, it gives 4.", "No, it’s empty."],
        correct: 1,
        explain: "The starting value already meets the stopping boundary.",
      },
    ],
    goal: "Could we trace a Python loop and predict its output with different start and stop values?",
  },
  {
    id: "verbs",
    subject: "English",
    level: "School",
    title: "Subject–verb agreement",
    unit: "Grammar",
    outcome:
      "Find the noun that controls the verb, even when another noun gets in the way.",
    mistake: "I wrote ‘The box of pencils are blue.’ Pencils is plural, right?",
    task: "Swap the verb so the sentence describes one blue box.",
    choices: ["is", "are", "were"],
    correct: 0,
    feedback: [
      "One box is blue. The pencils can be any colour.",
      "That agrees with pencils. Which thing are we describing?",
      "That would work for several boxes in the past.",
    ],
    hint: "Cover the words “of pencils” and read the sentence aloud.",
    urdu: "“Of pencils” chhupa kar jumla parho. Box aik hai ya zyada?",
    why: "How can I avoid being tricked by the closest noun?",
    reasons: [
      "Match the noun right before the verb.",
      "Find the main subject and match its number.",
      "Always use a plural verb after “of”.",
    ],
    reason: 1,
    rule: "The verb agrees with the main subject, even when another noun sits between them.",
    tests: [
      {
        prompt: "The keys to my room ___ missing. I think it’s “is”.",
        answers: ["is", "are"],
        correct: 1,
        explain: "The keys are missing. Room tells us which keys.",
      },
      {
        prompt: "A basket of mangoes ___ on the table. Did I get “is” right?",
        answers: ["Yes, is.", "No, are."],
        correct: 0,
        explain: "The basket is singular, even with many mangoes.",
      },
      {
        prompt: "Two pages of my book ___ torn. Can I use “is”?",
        answers: ["Yes, is.", "No, are."],
        correct: 1,
        explain:
          "Two pages are torn. Book only tells us where the pages came from.",
      },
    ],
    goal: "Can we practise finding the main subject when another noun comes before the verb?",
  },
  {
    id: "speed",
    subject: "Science",
    level: "School",
    title: "Average speed",
    unit: "Mechanics",
    outcome:
      "Use distance and travel time to compare the speeds of two journeys.",
    mistake:
      "If I take twice as long to ride the same road, I’m twice as fast!",
    task: "Ride 12 km at an average of 6 km/h. Set Pip’s travel time.",
    choices: ["1 hour", "2 hours", "3 hours"],
    correct: 1,
    feedback: [
      "That would mean 12 km in one hour. Give Pip more time.",
      "12 km in two hours means 6 km per hour on average.",
      "That spreads the trip over three hours, only 4 km per hour.",
    ],
    hint: "Divide 12 km by the number of hours. Look for 6.",
    urdu: "12 kilometre ko ghanton ki tadaad se divide karo. Jawab 6 chahiye.",
    why: "Why does taking longer make my average speed lower here?",
    reasons: [
      "Time adds extra distance.",
      "The bike gets lighter.",
      "The same distance is spread over more hours.",
    ],
    reason: 2,
    rule: "Average speed is total distance divided by total time.",
    tests: [
      {
        prompt: "I cycled 18 km in 3 hours. Was my average speed 9 km/h?",
        answers: ["Yes, 9 km/h.", "It was 6 km/h.", "It was 54 km/h."],
        correct: 1,
        explain: "18 divided by 3 gives 6 km/h.",
      },
      {
        prompt: "I cycled 8 km in half an hour. What was my average speed?",
        answers: ["16 km/h", "4 km/h", "8 km/h"],
        correct: 0,
        explain:
          "8 ÷ 0.5 gives 16 km/h. At this pace you’d cover 16 km in one hour.",
      },
      {
        prompt: "It took me 4 hours to travel 20 km. Did I average 5 km/h?",
        answers: ["No, 80 km/h.", "Yes, 5 km/h."],
        correct: 1,
        explain: "20 divided by 4 is 5.",
      },
    ],
    goal: "Can we work through average speed using a fixed distance and different travel times?",
  },
  {
    id: "partials",
    subject: "Mathematics",
    level: "University",
    title: "Partial derivatives",
    unit: "Calculus",
    outcome:
      "Differentiate one variable at a time and see which terms become zero.",
    mistake:
      "When I find ∂f/∂x, I differentiate both x and y. They’re both letters!",
    task: "For f = x² + 3xy + y², choose what to hold still while x changes.",
    choices: ["Freeze x", "Freeze y", "Freeze both"],
    correct: 1,
    feedback: [
      "That would let you find the partial derivative with respect to y.",
      "Now 3y acts like a constant multiplier, and y² stays fixed.",
      "That leaves nothing free to change.",
    ],
    hint: "The letter after ∂ in the denominator is the one you let move.",
    urdu: "Neechay ∂ ke baad jo letter hai usay badalnay do. Doosray ko fixed rakho.",
    why: "Why does 3xy contribute 3y to ∂f/∂x?",
    reasons: [
      "y acts like a fixed number multiplying x.",
      "Every y disappears.",
      "Both variables change together.",
    ],
    reason: 0,
    rule: "In a partial derivative with respect to x, treat y as constant. A term containing only y contributes zero.",
    tests: [
      {
        prompt: "For f = 4xy + y², is ∂f/∂x equal to 4y + 2y?",
        answers: ["Yes, 6y.", "It’s 4x.", "It’s 4y."],
        correct: 2,
        explain:
          "Hold y still. The derivative of y² with respect to x is zero.",
      },
      {
        prompt: "For f = x² + 5xy, what is ∂f/∂y?",
        answers: ["5x", "2x + 5x", "5y"],
        correct: 0,
        explain:
          "This time x is fixed. x² contributes zero and 5xy contributes 5x.",
      },
      {
        prompt: "For f = x²y + 7, did I get ∂f/∂x = 2xy right?",
        answers: ["No, it’s x².", "Yes, 2xy."],
        correct: 1,
        explain:
          "Keep y as the coefficient of x². The constant 7 contributes zero.",
      },
    ],
    goal: "Can we practise the difference between a fixed multiplier and a constant term in partial derivatives?",
  },
  {
    id: "references",
    subject: "Programming",
    level: "University",
    title: "Copies and references",
    unit: "C++",
    outcome:
      "Follow an assignment in memory to see when two names share a value.",
    mistake: "I changed b to 9 in C++. Why is a still 3?",
    task: "Choose a declaration that makes b another name for a.",
    choices: ["int b = a;", "int& b = a;", "int b = 9;"],
    correct: 1,
    feedback: [
      "That puts a copy in a second box. Look for a way to share one box.",
      "One box, two names. Writing to b changes a too.",
      "This starts a new box at 9. It doesn’t touch a.",
    ],
    hint: "A reference uses & in its declaration and shares the original object.",
    urdu: "Reference bananay ke liye declaration mein & lagao. Dono naam aik hi variable ke hain.",
    why: "What changed when you added & to the declaration?",
    reasons: [
      "The values are copied twice.",
      "b became a pointer.",
      "b now refers to the same integer as a.",
    ],
    reason: 2,
    rule: "A C++ reference is another name for the original object. An ordinary int copy is separate.",
    tests: [
      {
        prompt: "int x = 2; int& y = x; y++;\nI think x stayed at 2. Did it?",
        answers: ["No, x is 3.", "Yes, x is 2."],
        correct: 0,
        explain: "Incrementing y increments the same integer named x.",
      },
      {
        prompt: "int x = 8; int y = x; y = 4;\nWhat does x hold now?",
        answers: ["4", "8", "12"],
        correct: 1,
        explain: "y was a separate copy, so x stays 8.",
      },
      {
        prompt: "int x = 7; int& y = x; x = 1;\nIs y still 7?",
        answers: ["Yes, y is 7.", "No, y is 1."],
        correct: 1,
        explain: "The reference sees changes made through either name.",
      },
    ],
    goal: "Can we trace two C++ variables in memory and compare an int copy with an int reference?",
  },
  {
    id: "apostrophes",
    subject: "English",
    level: "School",
    title: "Possessive apostrophes",
    unit: "Punctuation",
    outcome: "Show whether one player or a whole team owns the equipment.",
    mistake:
      "I added an apostrophe to every word ending in s. That’s how plurals work!",
    task: "Show that one player owns this bat.",
    choices: ["players", "players’", "player’s"],
    correct: 2,
    feedback: [
      "That names several players but doesn’t show ownership.",
      "That says several players share the bat.",
      "One player owns it, so the apostrophe goes before the s.",
    ],
    hint: "Start with the owner, one player. Add ’s to show ownership.",
    urdu: "Maalik aik player hai. Us ke naam ke baad ’s lagao.",
    why: "How do I show that two players share one bat?",
    reasons: [
      "Start with players and add an apostrophe after the s.",
      "Add ’s to player.",
      "Leave out every apostrophe.",
    ],
    reason: 0,
    rule: "Add ’s to a singular noun like player. For a regular plural ending in s, add just an apostrophe to show ownership.",
    tests: [
      {
        prompt: "One teacher owns this pen. Which word fits before pen?",
        answers: ["teachers’", "teacher’s", "teachers"],
        correct: 1,
        explain: "There’s one teacher, so it’s the teacher’s pen.",
      },
      {
        prompt: "Three girls share a room. Which phrase shows that?",
        answers: ["the girls’ room", "the girl’s room"],
        correct: 0,
        explain: "The owners are girls. Add the apostrophe after the final s.",
      },
      {
        prompt: "I saw two ___ at the park. Nobody owns anything here.",
        answers: ["dog’s", "dogs’", "dogs"],
        correct: 2,
        explain: "A plain plural needs no apostrophe.",
      },
    ],
    goal: "Can we rewrite sentences to tell simple plurals apart from singular and plural possession?",
  },
  {
    id: "waves",
    subject: "Science",
    level: "College",
    title: "Pitch and amplitude",
    unit: "Sound waves",
    outcome:
      "Listen to a tone and change its frequency without changing the wave height.",
    mistake: "If I turn the volume up, the note must get higher too!",
    task: "Double the frequency from 220 Hz to 440 Hz without changing the amplitude.",
    choices: ["Taller waves", "Twice as many cycles", "Half as many cycles"],
    correct: 1,
    feedback: [
      "That increases amplitude. Compare the number of cycles in the same time.",
      "Twice the cycles in the same time means twice the frequency.",
      "That gives a lower 110 Hz note.",
    ],
    hint: "Count how many waves fit in the same time. Keep their height steady.",
    urdu: "Utne hi waqt mein lehron ki tadaad gino. Unki unchai wohi rakho.",
    why: "Which change raised the pitch of this pure tone?",
    reasons: [
      "Bigger amplitude.",
      "More cycles per second.",
      "A longer listening time.",
    ],
    reason: 1,
    rule: "For a pure tone, higher frequency means higher pitch. Amplitude affects loudness.",
    tests: [
      {
        prompt:
          "A pure tone goes from 300 Hz to 600 Hz. What happens to the pitch?",
        answers: ["It falls.", "It stays the same.", "It rises."],
        correct: 2,
        explain: "The frequency doubled, so the pitch rose one octave.",
      },
      {
        prompt:
          "I turn a 440 Hz tone down to a smaller amplitude. Did the frequency change?",
        answers: ["No, it’s still 440 Hz.", "Yes, it halved."],
        correct: 0,
        explain:
          "The wave is shorter in height but still repeats 440 times a second.",
      },
      {
        prompt:
          "I counted 100 complete cycles in half a second. Is that 100 Hz?",
        answers: ["Yes, 100 Hz.", "No, 200 Hz."],
        correct: 1,
        explain:
          "Frequency counts cycles in a full second. 100 ÷ 0.5 gives 200 Hz.",
      },
    ],
    goal: "Can we draw sound waves and change pitch and amplitude separately?",
  },
  {
    id: "breakeven",
    subject: "Business",
    level: "College",
    unit: "Entrepreneurship",
    title: "Break-even analysis",
    outcome:
      "Set a chai price and calculate how many cups will cover the café’s daily rent.",
    mistake:
      "If I sell each cup for Rs. 85, all Rs. 85 can go towards the rent.",
    task: "A cup sells for Rs. 85 and costs Rs. 55 to make. How many cups cover Rs. 900 rent, with no other costs?",
    choices: ["11 cups", "30 cups", "45 cups"],
    correct: 1,
    feedback: [
      "The till holds Rs. 935, but ingredients cost Rs. 605. Only Rs. 330 goes towards rent.",
      "Exactly. The Rs. 30 left from each cup covers Rs. 900 on cup 30.",
      "Rent is covered earlier. At 45 cups you already have Rs. 450 in profit.",
    ],
    hint: "Subtract the cost of one cup before dividing the rent.",
    urdu: "Har cup ki qeemat se us ki laagat nikaalo. Phir roz ka kiraaya bachi hui raqam se divide karo.",
    why: "Why can’t I divide the rent by the selling price?",
    reasons: [
      "The price already excludes all costs.",
      "Each sale must pay for that cup’s ingredients first.",
      "Rent increases with every sale.",
    ],
    reason: 1,
    rule: "Subtract unit cost from price. Divide fixed costs by that positive difference and round up to a whole sale.",
    tests: [
      {
        prompt:
          "If we lower the price to Rs. 75, will 30 cups still cover Rs. 900 rent at Rs. 55 cost?",
        answers: ["Yes, 30 is enough.", "No, we need 45 cups."],
        correct: 1,
        explain: "Each cup now leaves Rs. 20. Dividing 900 by 20 gives 45.",
      },
      {
        prompt:
          "Each cup contributes Rs. 40. Can I cover Rs. 900 rent with 22 cups?",
        answers: ["No, it takes 23.", "Yes, 22 covers it."],
        correct: 0,
        explain:
          "22 cups leave Rs. 880, which is Rs. 20 short. Cup 23 takes you to Rs. 920.",
      },
      {
        prompt:
          "If we charge exactly what each cup costs, will enough sales pay our rent?",
        answers: ["Yes, if we sell enough.", "No, each sale contributes zero."],
        correct: 1,
        explain:
          "All the money from each cup goes back into making it. There is nothing left for rent.",
      },
    ],
    goal: "Can we compare fixed costs and variable costs, then calculate the break-even point for a small café?",
  },
  {
    id: "proximity",
    subject: "Design",
    level: "School",
    unit: "Visual layout",
    title: "Grouping with space",
    outcome:
      "Rearrange a café menu so readers can match each drink to its price at a glance.",
    mistake: "Equal spacing always makes a menu easier to read.",
    task: "The price belongs to the drink above it. Which spacing makes those pairs easiest to see?",
    choices: [
      "Equal gaps",
      "Larger gap before the price",
      "Smaller gap before the price",
    ],
    correct: 2,
    feedback: [
      "With identical gaps, the price sits halfway between two drinks.",
      "This pushes the first price towards the next drink.",
      "The tighter gap groups each drink with its own price.",
    ],
    hint: "Look at the first price. Which drink is closest to it?",
    urdu: "Har drink ki qeemat us ke naam ke qareeb rakho. Do drinks ke darmiyan zyada jagah chhoro.",
    why: "Why do the small gaps help people read this menu?",
    reasons: [
      "Nearby items tend to look related.",
      "Small gaps always increase the font size.",
      "Spacing changes the price.",
    ],
    reason: 0,
    rule: "Use less space inside each group than between groups. This is the design principle of proximity.",
    tests: [
      {
        prompt: "I have a label above each input. Which gap should be smaller?",
        answers: [
          "The gap between the label and its input.",
          "The gap after the input before the next label.",
        ],
        correct: 0,
        explain:
          "A label should sit closer to its own input than to the previous one.",
      },
      {
        prompt:
          "A caption sits between two pictures. How can I show that it describes the first?",
        answers: [
          "Centre it exactly between both.",
          "Move it closer to the first picture.",
        ],
        correct: 1,
        explain:
          "A shorter distance makes the caption and the first picture read as a pair.",
      },
      {
        prompt:
          "There are 6 px between a heading and its text. Which gap best separates the next section?",
        answers: ["18 px", "3 px"],
        correct: 0,
        explain:
          "18 px creates a stronger separation between sections than the 6 px within each one.",
      },
    ],
    goal: "Can we use proximity to group labels, prices and explanations on a phone screen?",
  },
];

export function findLesson(id?: string | null) {
  return lessons.find((item) => item.id === id);
}
export function lessonPath(lesson: Lesson, variant = 0) {
  return (
    "/teach/" + lesson.id + "/" + (variant ? "?challenge=" + (variant + 1) : "")
  );
}
export function variantIndex(lesson: Lesson, value?: string | string[] | null) {
  return typeof value === "string" &&
    lesson.tests.some((_, i) => String(i + 1) === value)
    ? Number(value) - 1
    : 0;
}
