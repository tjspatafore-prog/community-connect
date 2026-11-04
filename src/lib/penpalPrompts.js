// Writing starters, seasonal ideas and milestone nudges for the PenPal portal.

export const WRITING_PROMPTS = [
  { id: "learning", label: "What are you learning?", starter: "I would love to hear what you are learning at school right now. Something I learned recently was " },
  { id: "thanks", label: "Something you're thankful for", starter: "One thing I am thankful for this week is " },
  { id: "day", label: "A day in your life", starter: "Here is what a normal day looks like for me: " },
  { id: "proud", label: "Something you're proud of", starter: "Something I am proud of lately is " },
  { id: "verse", label: "A verse or prayer", starter: "A verse I have been thinking about is " },
  { id: "question", label: "Ask them a question", starter: "I have a question for you: " },
  { id: "encourage", label: "A word of encouragement", starter: "I want you to know that " },
];

const SEASONAL_IDEAS = {
  0: { label: "A new year", prompt: "What is one thing you are hoping for this year?" },
  1: { label: "A note of friendship", prompt: "Who is someone you are glad to know, and why?" },
  2: { label: "A new school term", prompt: "What are you most looking forward to this term?" },
  3: { label: "A season of hope", prompt: "What does hope mean to you this season?" },
  4: { label: "Something growing", prompt: "What is something you have been practising or growing at lately?" },
  5: { label: "Halfway through the year", prompt: "What has been the best part of your year so far?" },
  6: { label: "A favourite memory", prompt: "Tell them about a memory that still makes you smile." },
  7: { label: "Back to school", prompt: "What do you want to learn this school year?" },
  8: { label: "A grateful heart", prompt: "What are three small things you are thankful for?" },
  9: { label: "A favourite place", prompt: "Describe a place where you feel most at peace." },
  10: { label: "A season of thanks", prompt: "Who has helped you recently, and how?" },
  11: { label: "Christmas joy", prompt: "What is your favourite part of this season?" },
};

export function seasonalIdea(date = new Date()) {
  return SEASONAL_IDEAS[date.getMonth()] || SEASONAL_IDEAS[0];
}

// Days until the child's next birthday, or null when the date is unusable.
export function daysUntilBirthday(birthday, today = new Date()) {
  if (!birthday) return null;
  const d = new Date(birthday);
  if (isNaN(d.getTime())) return null;
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let next = new Date(t.getFullYear(), d.getMonth(), d.getDate());
  if (next < t) next = new Date(t.getFullYear() + 1, d.getMonth(), d.getDate());
  return Math.round((next - t) / 86400000);
}

// A gentle invitation to write: a birthday if one is close, otherwise the season.
export function milestoneFor(child, today = new Date()) {
  const first = (child?.name || "your PenPal").split(" ")[0];
  const days = daysUntilBirthday(child?.birthday, today);

  if (days === 0) {
    return {
      label: "Birthday today",
      isBirthday: true,
      note: `Today is ${first}'s birthday. A note today would be opened on the very day.`,
      starter: `Happy birthday, ${first}! I hope today is full of joy. `,
    };
  }

  if (days !== null && days <= 45) {
    const when = new Date(child.birthday);
    when.setFullYear(today.getFullYear());
    if (when < today) when.setFullYear(today.getFullYear() + 1);
    return {
      label: "Birthday soon",
      isBirthday: true,
      note: `${first}'s birthday is coming up on ${when.toLocaleDateString(undefined, { month: "long", day: "numeric" })}. Writing now means it can arrive in good time.`,
      starter: `Your birthday is coming up soon, so I wanted to write early. `,
    };
  }

  const idea = seasonalIdea(today);
  return { label: idea.label, isBirthday: false, note: idea.prompt, starter: idea.prompt + " " };
}