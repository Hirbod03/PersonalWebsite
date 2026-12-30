// The words the letter can start with. `pickOther` chooses between them.
export const PLACEHOLDERS = [
  'Write your message here…',
  'Once upon a time, in your inbox…',
  'Tell me something the pigeon would gossip about…',
  'Dear diary. No, wait, wrong letter…',
  'Big news? Small news? Bird news?',
  'Start anywhere. The pigeon can’t read…',
  'Your finest penmanship goes here…',
];

// Each text is a beginning, so it ends with a space, ready for the visitor to carry on
export const OPENERS = [
  {
    label: 'I have an idea',
    texts: [
      'I had an idea in the shower and it survived the towel. It goes like this: ',
      'Picture this. It’s ridiculous, but stay with me: ',
      'This started as a doodle on a napkin. The napkin says: ',
      'I have a plan. It’s 10% genius and 90% string: ',
      'My rubber duck has heard this one and didn’t object: ',
      'It’s either brilliant or I need a nap. You decide: ',
      'I told my houseplant about this and it grew an inch. Here it is: ',
    ],
  },
  {
    label: 'I found a bug',
    texts: [
      'I found a bug on your website. It has six legs and a lot of confidence. It was last seen ',
      'Something on your website wiggled, and I don’t think it was supposed to. Steps to reproduce: ',
      'Expected result: a normal website. Actual result: ',
      'I clicked a thing and the thing clicked back. Here’s what happened: ',
      'It may be a feature wearing a fake moustache, but I think I found a bug: ',
      'I’ve trapped a bug under a glass. Please come and get it. It was hiding in ',
      'Your tests are green, but I’ve seen things. Specifically: ',
    ],
  },
  {
    label: 'I just like pigeons',
    texts: [
      'No agenda. I am mostly here for the pigeon. Please tell it ',
      'Is the pigeon single? Asking for a dove. Also, ',
      'On a scale of one to coo, your pigeon is a coo. My favourite part is ',
      'I’ve hidden a breadcrumb in this letter. The pigeon will find it right after the word ',
      'I am three pigeons in a trench coat, and we have a question: ',
      'Please give the pigeon a tiny hat. I’m picturing ',
      'I came for the website and stayed for the bird. If I had a pigeon, I’d name it ',
    ],
  },
];

// A random entry that is never the one just shown
export function pickOther(list, previous) {
  const others = list.filter(text => text !== previous);
  return others[Math.floor(Math.random() * others.length)];
}
