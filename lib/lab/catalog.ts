export const spaces = [
  ["home", "Overview"],
  ["match", "Compare explanations"],
  ["passport", "Skill Passport"],
  ["museum", "Common mistakes"],
  ["mission", "Applied projects"],
  ["exam", "Exam room"],
  ["rooms", "Live practice"],
  ["studio", "Teacher Studio"],
  ["review", "Review desk"],
] as const;
export type Space = (typeof spaces)[number][0];
export function path(space: Space, topic?: string) {
  return (
    "/lab/" +
    (space === "home" ? "" : space + "/") +
    (topic ? "?topic=" + encodeURIComponent(topic) : "")
  );
}
export const parts = [
  {
    name: "Finance",
    brief:
      "A chai costs Rs. 55 to make. Set a price and show how many cups cover Rs. 900 of daily rent.",
  },
  {
    name: "Programming",
    brief:
      "Sketch the logic for a group order. Show a test using three teas and two sandwiches.",
  },
  {
    name: "Design",
    brief:
      "Design a two-colour menu for a phone. Describe the layout and how a customer spots an allergen.",
  },
  {
    name: "Writing",
    brief:
      "Write a two-line launch announcement and explain how you would reach students on a tight budget.",
  },
];

export const examples: Record<string, [string, string, string]> = {
  breakeven: [
    "Split each Rs. 85 sale into two jars. Rs. 55 replaces the ingredients, and Rs. 30 goes into the rent jar. Count how many pours fill Rs. 900.",
    "Even if the till is full, the supplier must be paid. Ten cups contribute Rs. 300, so you need three batches of ten.",
    "Aik cup se 30 rupay bachtay hain. 900 rupay kiraaya poora karne ke liye 30 cup bechne honge.",
  ],
  proximity: [
    "Draw a box around each drink and its price, then erase the box. The larger gap between pairs should still show each group.",
    "On a form, a label sits just above its own field. Leave more space before the next label so readers know where to type.",
    "Jo cheezen aik saath parhni hain unhein paas rakho. Agla group shuru karne se pehle zyada jagah chhoro.",
  ],
  pizza: [
    "Imagine folding one roti in half, then in half again. Each quarter becomes two eighths with one more fold.",
    "One pizza, eight friends. Four friends leave. How much can each of the remaining four have now?",
    "Pizza wohi hai. Chaar logon mein baanto to har shakhs ko aath logon ke muqable mein dugna milay ga.",
  ],
  loops: [
    "Draw a fence at 5. Start at 1 and leave a footprint on every number before the fence. The last print is 4.",
    "The bus starts at stop 1. Jump off just before stop 5. You’ve visited 1, 2, 3 and 4.",
    "Python mein range ka aakhri number shaamil nahi hota. Agar 4 tak print karna hai to stop 5 rakho.",
  ],
  verbs: [
    "Cross out ‘of pencils’. The box ___ blue. Now one subject is left to match.",
    "Imagine you’ve ordered one box of 100 pencils. How many boxes arrive? One box is here.",
    "‘Of pencils’ ko hata do. Aik box hai, is liye ‘is’ lagay ga.",
  ],
  speed: [
    "Draw twelve blocks. Split them into two equal rows for two hours. Each row holds six kilometres.",
    "A rider goes 12 km in two hours. At a steady pace the halfway point is 6 km after an hour.",
    "Faasla 12 km hai, waqt 2 ghantay. Har ghantay ka ausat 12 ko 2 se divide kar ke nikalo.",
  ],
  partials: [
    "Picture a hillside. Walk east, keeping your north coordinate fixed. The slope along this path is a partial derivative.",
    "Substitute y = 5 into 3xy. You get 15x, whose x derivative is 15. Put 3y back in place of 15.",
    "x ke hisaab se derivative lete waqt y ko number samjho. 3xy ka jawab 3y hai.",
  ],
  references: [
    "Draw one box named a. An int copy gets a new box. An int& reference puts a second label on the first box.",
    "A photocopy of your notebook can change independently. Two nicknames for the same notebook point to the same pages.",
    "int b = a alag copy hai. int& b = a mein aik hi variable ke do naam hain.",
  ],
  apostrophes: [
    "Draw a line after the owner. One player | ’s bat. Several players | ’ bat.",
    "One captain owns a cap. It’s the captain’s cap. Two captains share an office. It’s the captains’ office.",
    "Pehle maalik likho. Aik player ke liye player’s. Kai players ke liye players’.",
  ],
  waves: [
    "Fit four waves in the same space on a time graph where two waves used to be. Keep the peaks just as tall.",
    "Play a single pure note louder. It is still the same note. Double its frequency and it rises an octave.",
    "Awaaz ki bulandi amplitude se badalti hai. Frequency dugni karne se sur aik octave ooncha hota hai.",
  ],
};

