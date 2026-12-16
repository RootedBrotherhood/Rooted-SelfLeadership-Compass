import * as de from './catalog';

export const pages = ['Mirror', 'Today', 'Compass', 'Your journey', 'Character', 'Brotherhood'];
export const chapters = ['Lover · Water', 'Magician · Air', 'King · Earth', 'Warrior · Fire', 'Presence · All four strengths'];
export const zones = ['Roots', 'Trunk', 'Crown'];

// Share skill and guide associations, layout and saved indexes with the German catalogue.
const day = (i: number, question: string, action: string, mini: string) => ({ ...de.days[i], question, action, mini });
export const days = [
  day(0, 'How are you, really?', 'Find one honest word after your first sip in the morning.', 'Find one honest word'),
  day(1, 'How do you know when you’re rushing?', 'Notice your breath just before you open a door.', 'Pause at the next door'),
  day(2, 'What would feel good in your body today?', 'Listen to one small request from your body. Stand up for a moment or have a drink.', 'Take a sip of water'),
  day(3, 'What do you feel when you take your time?', 'Put your phone aside at breakfast. Feel the warmth of the cup in your hands.', 'Hold the cup in both hands'),
  day(4, 'What do you notice in a moment of quiet?', 'Close your eyes for a moment. Which sound is closest to you?', 'Notice one sound'),
  day(5, 'When did it feel good to be in your body today?', 'Let one pleasant part of your day last a little longer.', 'Notice a pleasant moment'),
  day(6, 'Who can you tell how you really feel?', 'Share one honest sentence with someone you trust.', 'Say it to yourself'),
  day(7, 'What does your hand do when you have to wait?', 'Leave a short wait unfilled. What do you want to do first?', 'Notice your first impulse'),
  day(8, 'What thought do you wake up with?', 'With your first sip of the morning, write down the sentence that was already there.', 'Write down one word'),
  day(9, 'When will you reach for your phone today?', 'Guess a moment. Tonight, think back to what actually happened.', 'Notice one trigger'),
  day(10, 'When were you especially hard on yourself over a small mistake?', 'Listen to the tone you use with yourself. How would the same words sound between friends?', 'Notice your inner tone'),
  day(11, 'Which rule from your past do you still follow?', 'Write down a familiar rule like “Work comes first”. When does it help?', 'Notice an old rule'),
  day(12, 'What happened just before you last said yes too quickly?', 'Replay the moment. What were you afraid might happen if you said no?', 'Find the thought before your yes'),
  day(13, 'What have you noticed about yourself this week?', 'Recall two similar moments. Give the pattern a name.', 'Name one change'),
  day(14, 'When did you last say “It’s fine” and mean something else?', 'Put what you really wanted into one sentence for yourself.', 'Say what you want quietly'),
  day(15, 'How do you know you need a break in a conversation?', 'If it feels right, ask for a pause and agree when to come back.', 'Ask for a short break'),
  day(16, 'What deserves your full attention today?', 'Turn off notifications for ten minutes to make space for something important.', 'Mute one notification'),
  day(17, 'What value lies beneath your anger?', 'Recall a small disagreement. Finish the sentence “What matters to me is …”', 'Name one value'),
  day(18, 'When you turn down a request, what are you saying yes to?', 'Keep a moment free. Choose who or what you want to give it to.', 'Choose one boundary for today'),
  day(19, 'What have you only hinted at asking for?', 'Put your wish into words that leave the other person free to answer.', 'Say your wish quietly'),
  day(20, 'Which decision would show what matters to you?', 'Make, change or deliberately turn down one commitment.', 'Name one value'),
  day(21, 'What promise to yourself do you keep putting off?', 'Take two minutes to start. Then decide whether to keep going.', 'Save one minute for yourself'),
  day(22, 'What would you like to return to after a break?', 'Open the book, put on your shoes or lay out a pen.', 'Make the first move'),
  day(23, 'Which idea keeps coming back?', 'Get the idea onto paper. A sketch is enough.', 'Write one line'),
  day(24, 'What would you like to make easier in your day?', 'Pair a small step with something familiar. Take a slow breath out as the kettle boils.', 'Choose a cue'),
  day(25, 'What would you make time for even if nobody noticed?', 'Start something that brings you joy.', 'Think of a small joy'),
  day(26, 'What helps on a busy day?', 'Try the smallest version of your practice. How does it feel?', 'Repeat one movement'),
  day(27, 'What would you like to return to tomorrow?', 'Tonight, put something out to remind you of your promise to yourself.', 'Leave a reminder in sight'),
  day(28, 'What happens inside you before you answer?', 'Sit quietly and recall a request. Feel your reaction. Notice your pattern. Choose your answer and say it softly.', 'Take one breath before you answer'),
  day(29, 'What would you like to keep in an ordinary week?', 'Be still. Feel what helps you. Notice when you miss it. Choose one small practice and do it now.', 'Bring one mindful breath into your day'),
];

export const firstJourney = de.firstJourney.map(original => {
  const match = de.days.findIndex(d => d.question === original.question);
  return { ...days[match], skill: original.skill };
});
function original(i: number, question: string, action: string, mini: string) {
  firstJourney[i] = { question, action, mini, skill: de.firstJourney[i].skill };
}
original(3, 'What do you reach for automatically in the morning?', 'Try one familiar moment without the news for a week, such as breakfast.', 'Put your phone aside briefly');
firstJourney[4].action = 'Stay with that moment. Notice one sound around you.';
original(6, 'Which pause really helped?', 'Decide what you’d like to repeat tomorrow.', 'Remember a good break');
firstJourney[7].action = 'Let a short wait pass without filling it.';
original(8, 'When did you notice your mind wandering?', 'Bring your attention back to what you were doing.', 'Return to your breath once');
firstJourney[9].action = 'End, change or keep your experiment. “No difference” is an answer too.';
original(10, days[10].question, 'Say what you’d say to a good friend.', 'Say something kind to yourself');
original(12, days[12].question, 'Next time try “Let me check and get back to you.”', 'Pause before replying');
original(13, 'What can you leave for another day?', 'Take a rest day. This question can stay unanswered.', 'Allow yourself a pause');
original(16, 'What keeps happening between you?', 'Name your part and ask how the other person experienced the moment.', 'Name your part');
original(17, 'What would you like to put right from yesterday?', 'Talk about one action without expecting a particular response.', 'Think of a sentence to clear the air');
original(18, 'Which strength would help you today?', 'Choose between feeling, noticing, choosing and acting. Use a question from chapter two.', 'Choose one strength');
original(19, 'Whose voice would you like to hear again?', 'Ask a friend for a walk or a short call.', 'Write down a friend’s name');
original(20, 'Who can you be quiet with?', 'Take a rest day alone or find some quiet company.', 'Allow silence');
firstJourney[21].action = 'Set aside a little time just for you.';
original(22, 'When did you last do something for no particular reason?', 'Go outside for a few minutes without recording anything.', 'Look out of the window');
original(23, 'Who are you when nobody needs you today?', 'Take the question for a walk. You can also read the exercise in chapter 21.', 'Carry the question with you');
original(24, 'Which quality do you envy in someone?', 'Give it a little space, perhaps by asking to speak.', 'Notice someone’s strength');
original(26, 'Where could the tree help you today?', 'Look at your state, a pattern or a direction. One perspective is enough.', 'Choose one point on the tree');
original(28, 'What did you notice a little sooner this time?', 'Compare a moment with a similar one near the start.', 'Acknowledge one change');
original(29, days[29].question, 'Choose up to two practices and a lighter version for busy days.', 'Choose one practice');
export const questions = [...days, ...firstJourney].map(d => d.question);

const skill = (i: number, title: string, value: string, mini: string, action: string, question: string) =>
  ({ ...de.skills[i], title, value, mini, action, question });
export const skills = [
  skill(0, 'Grounding', 'Presence', 'Feel your feet on the ground', 'Sit still for a minute and notice what’s around you.', 'What do you feel as you sit here?'),
  skill(1, 'Self-care', 'Care', 'Open a window', 'Walk a little without headphones.', 'What would you wish for a good friend right now?'),
  skill(2, 'Knowing your values', 'Clarity', 'Name one value', 'Consider a decision in light of one value.', 'What value do you want to live by today?'),
  skill(3, 'Coming back', 'Patience', 'Make a start', 'After a break, take the first step of an old routine.', 'How would you start again today?'),
  skill(4, 'Steady rhythm', 'Reliability', 'Set up the first step', 'Pair a small practice with your first coffee.', 'What promise fits your week?'),
  skill(5, 'Evening calm', 'Peace', 'Recall one moment', 'Write three sentences about your day this evening.', 'What can you let go of tonight?'),
  skill(6, 'Focus and boundaries', 'Freedom', 'Mute one notification', 'Keep ten minutes free for one thing.', 'What would you like to say no to today?'),
  skill(7, 'Bringing ideas to life', 'Creativity', 'Sketch an idea', 'Work on an idea that brings you joy.', 'What would you like to bring into the world?'),
  skill(8, 'Connection', 'Connection', 'Send a greeting', 'Ask a friend for a chat.', 'Who would you like to feel closer to again?'),
  skill(9, 'Your own voice', 'Courage', 'Put a wish into words', 'Tell someone honestly what you need.', 'What went unsaid yesterday?'),
  skill(10, 'Morning clarity', 'Truth', 'Write down a word', 'Note one thought with your first drink of the day.', 'What’s on your mind this morning?'),
];

export const guides: typeof de.guides = [
  {
    ...de.guides[0], title: 'Lover', verb: 'Feel', element: 'Water',
    scene: 'He hands you a warm cup. “How are you?” You almost say “Fine”. Then you feel how tired you are.',
    questions: ['What really matters to you?', 'Who can you be honest with about how you feel?', 'How do you know you feel close to someone?', 'What part of yourself would you like to show someone you trust?'],
    action: 'Go for a walk with a friend. Show each other something you find beautiful.',
    prompt: 'What did you only see through your friend’s eyes?', gift: 'Cup', meaning: 'Ask for closeness',
  },
  {
    ...de.guides[1], title: 'Magician', verb: 'Notice', element: 'Air',
    scene: 'A friend needs help moving tomorrow. You type “Sure”. “How often do you say yes that quickly?” asks the Magician.',
    questions: ['What keeps happening in your day?', 'What happens just before you reach for your phone?', 'Which moment would you like to be more present for?', 'Which familiar habit do you understand better now?'],
    action: 'Guess when you’ll next reach for your phone. Notice when it happens.',
    prompt: 'How close was your guess?', gift: 'Lens', meaning: 'See a pattern',
  },
  {
    ...de.guides[2], title: 'King', verb: 'Choose', element: 'Earth',
    scene: 'You feel the ground beneath your feet. “What did you promise yourself for tomorrow?” You remember. “A morning to myself.”',
    questions: ['What would you like to make time for today?', 'Which promise to yourself would you like to keep today?', 'What would you like to make time for this week?', 'Which choice will still feel right tomorrow?'],
    action: 'Keep time free for something you care about. Notice the next request that competes for it.',
    prompt: 'What value guided your decision?', gift: 'Seal', meaning: 'Protect your time',
  },
  {
    ...de.guides[3], title: 'Warrior', verb: 'Act', element: 'Fire',
    scene: 'He puts another log on the fire. “What would you say to your friend?” You delete “Sure” and begin again.',
    questions: ['Which part is in your hands today?', 'What could you start in the next two minutes?', 'What small boundary could you put into words today?', 'What helps you start again after a break?'],
    action: 'Start something you’ve been putting off. After two minutes, decide again.',
    prompt: 'Which was harder, starting or stopping?', gift: 'Coat', meaning: 'Begin again',
  },
];

export const branches = [
  { ...de.branches[0], title: 'Check your own plans', action: 'Look at what you’d planned for your free time. Would you protect that time for a friend?', prompt: 'You can keep your morning. What would a kind no sound like?' },
  { ...de.branches[1], title: 'Ask what’s needed', action: 'Ask your friend exactly what they need help with. Start by listening.', prompt: 'Maybe they need your car for a moment. Maybe they need you all day. What do you know now?' },
  { ...de.branches[2], title: 'Offer another time', action: 'Offer a time that really works for you. Let your friend decide whether that helps.', prompt: 'You can have different needs. What could you add next time?' },
];
export const colourNames = [
  ['Sand', 'Honey', 'Bronze', 'Chestnut', 'Ebony'],
  ['Black', 'Brown', 'Copper', 'Blond', 'Silver'],
  ['Sea green', 'Terracotta', 'Ochre', 'Blue', 'Berry'],
  ['Gold', 'Sage', 'Rust', 'Linen', 'Lilac'],
];
export const rooms = [
  { ...de.rooms[0], name: 'By the campfire', question: 'How did you treat yourself today?', about: 'An open evening. You’re welcome to just listen.' },
  { ...de.rooms[1], name: 'Quiet by the lake', question: 'What do you notice right now?', about: 'We make time for silence together.' },
  { ...de.rooms[2], name: 'Sunday circle', question: 'What would you like to take into next week?', about: 'A short reflection. Take turns sharing or pass.' },
];
