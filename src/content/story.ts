/**
 * The story, in play order. Canon and reasoning: a.i./plan/v2-story.md.
 *
 * Every level has a `before` (what Thaddeus is trying to remember) and an
 * `after` (what comes back). Every chapter opens and closes with a scene in
 * the library, where the present-day mystery moves.
 */
export type Speaker =
  | 'thaddeus' | 'ione' | 'kadmos' | 'aristandros' | 'nikandra' | 'podarkes' | 'timandra' | 'thessaly' | 'girl' | 'singer';

export type Line = { who?: Speaker; text: string };
export type Beat = { title: string; before: string; after: string };
export type ChapterStory = {
  name: string;
  voyage: string;
  age: string;
  open: Line[];
  close: Line[];
  beats: Beat[];
};

export const SPEAKER_NAMES: Record<Speaker, string> = {
  thaddeus: 'Thaddeus',
  ione: 'Ione',
  kadmos: 'Kadmos',
  aristandros: 'Aristandros',
  nikandra: 'Nikandra',
  podarkes: 'Podarkes',
  timandra: 'Timandra',
  thessaly: 'Thessaly',
  girl: 'The girl',
  singer: 'The singer',
};

export const PROLOGUE: Line[] = [
  { text: 'The Great Library of Urania burned for one night. It took one wing, and it took all of it: every chart of every sea.' },
  { text: 'In the morning they found an old man sitting in the ash with his hands burned. He could not say how he came to be there. He could not say very much at all.' },
  { who: 'ione', text: 'Good morning. My name is Ione. I look after the charts, or I did. Yours is Thaddeus Vane.' },
  { who: 'thaddeus', text: 'Is it? That sounds like a man who owes somebody money.' },
  { who: 'ione', text: 'You sailed these waters. All of them. I think your hands still know the way, even if you don’t.' },
  { text: 'She lays a scorched sheet in front of him. One corner of coastline is left. He looks at it for a long time, and then, without deciding to, he picks up the pen.' },
];

export const CHAPTERS: ChapterStory[] = [
  {
    name: 'The Coastal Fringe',
    voyage: 'Where it started',
    age: 'Sixteen years old',
    open: [
      { who: 'ione', text: 'Start with the oldest one. They say the oldest go last.' },
      { who: 'thaddeus', text: 'Korakos. That’s Korakos. There was a hut there, and a woman with one good eye who could smell weather.' },
      { who: 'timandra', text: 'White water means rock, boy. You’ll hear it before you see it. And if you can’t see at all, sing. The song knows the way.' },
      { who: 'thaddeus', text: 'My grandmother. She had a song for the boats. I thought it was a lullaby.' },
    ],
    beats: [
      { title: 'Past the second reef', before: 'I had drawn this water from the cliffs a hundred times and never once from a moving deck. It turned out those were not the same coastline.', after: 'The captain had one eye, and kept it on me. “You know this water or you don’t, boy.” I said I knew it. I was right as far as the second reef.' },
      { title: 'What the sea kept', before: 'Three boats had gone missing from my village that season. We found what was left of them in the shallows, and I had to say whose was whose.', after: 'My father’s net-weight was among them. Nobody had told me he was lost on the Fringe. I put it in my pocket and said nothing.' },
      { title: 'Oars at half speed', before: 'Podarkes had the lead oar. He was built like a bear and answered to it. He rowed where I pointed without once looking round.', after: '“You’re not checking,” I told him. “Boy,” he said, “if you’re wrong I’ll know soon enough.” It was the first time anyone had trusted me with their neck.' },
      { title: 'Three sisters, low', before: 'Clear sky, no wind. Nikandra took the watch with me. She had been a temple girl once and wore an owl’s feather, and never said why.', after: '“You read them like letters,” she said. I told her they were letters. She laughed at me, and then she asked me to teach her.' },
      { title: 'Singing on the water', before: 'On the third night we heard it: singing, out where nobody should be. The hull began to turn toward it on its own.', after: 'We lashed three men to the mast. They wept to be let go. It was the most beautiful thing I ever heard, and I knew the tune.' },
      { title: 'The first verse', before: 'It was my grandmother’s song. The thing in the fog had the first line and nothing after it. She sang it over and over, like someone patting their pockets for a key.', after: 'She had not been hunting anyone. She was drowned and lost, and had been asking every boat that passed for the way home.' },
      { title: 'The hidden cove', before: 'So I stood at the bow, sixteen and shaking, and I took us in to where she was, to sing her the rest.', after: 'She listened to the end. Then the fog went out like a tide, and there was only water. The captain put a hand on my shoulder and said nothing, which from him was a speech.' },
    ],
    close: [
      { who: 'ione', text: 'You’re smiling.' },
      { who: 'thaddeus', text: 'I was brave. I’d forgotten that. You’d think a man would hold on to that one.' },
      { who: 'ione', text: 'What’s this, in the corner? You drew it just now. The little bird.' },
      { who: 'thaddeus', text: 'I didn’t draw any bird.' },
      { text: 'It is an owl, no bigger than a thumbnail. The ink is still wet.' },
    ],
  },
  {
    name: 'The Verdant Lowlands',
    voyage: 'The honest map',
    age: 'Nineteen years old',
    open: [
      { who: 'ione', text: 'The city would like to know how the fire began. They’ve decided it was raiders.' },
      { who: 'thaddeus', text: 'And what have you decided?' },
      { who: 'ione', text: 'That raiders usually break the lock.' },
      { text: 'She turns the next sheet toward him before he can answer. River country. Willows. He can smell bread.' },
    ],
    beats: [
      { title: 'Upriver', before: 'We took grain upriver to a town called Skiron. The river had opinions. You didn’t steer so much as argue.', after: 'I charted every bend. I was proud of that map. It was the truest thing I had ever made.' },
      { title: 'Market day', before: 'Skiron had a market you could get lost in. The baker’s children followed Podarkes about because he could lift two of them on each arm.', after: 'Kadmos kept our ledger. A trader’s son, clever and sour. He asked if he might make a copy of my river chart, for the accounts. I was flattered.' },
      { title: 'The low road', before: 'We went back down on the spring flood, faster than I liked, with the current doing the thinking.', after: 'Halfway to the sea we passed nine long boats going up. Dark sails. They never touched the banks or slowed for a bend. I remember thinking what good pilots they must have.' },
      { title: 'The plough', before: 'That night there was a glow behind us, upriver, where no city was big enough to make one. I looked at the stars instead. I told myself it was the moon.', after: 'It was Skiron. We turned back in the morning. There was nobody left to be of use to.' },
      { title: 'Nine boats', before: 'We found one of their boats grounded on the bank. My chart was pinned beside the steering oar: my own hand, every bend and shoal, in Kadmos’s neat copy.', after: 'He had sold it for forty weights of bronze. “I sold them a drawing,” he said. “What they did with it is theirs.” I have never known what to say to that. I only know a true map can burn a town.' },
      { title: 'The second verse', before: 'Nikandra found me at the river with the chart, about to drown it. “Don’t,” she said. “Teach it to lie.”', after: 'So I drew the river again, with one bend wrong. In the corner I put an owl, small, after her feather. That way the four of us would always know which maps were lies.' },
      { title: 'The black sails', before: 'We let them find the new chart. Then we let them find us. All I had to do was stay ahead, and lead them to the bend that wasn’t there.', after: 'Nine boats went onto the shoals at full stroke. Kadmos was gone by nightfall, with the bronze. I heard them shouting in the dark for a long time. I had done that with a pen.' },
    ],
    close: [
      { who: 'thaddeus', text: 'The owl means it’s a lie. That’s what it’s for. If there’s an owl in the corner, the map is wrong on purpose.' },
      { who: 'ione', text: 'I’ve been through what’s left of the wing. Every scrap with a corner on it.' },
      { who: 'thaddeus', text: 'And?' },
      { who: 'ione', text: 'They all had owls, Thaddeus. Every chart in the library.' },
    ],
  },
  {
    name: 'The Mountain Spine',
    voyage: 'What I told them',
    age: 'Twenty-two years old',
    open: [
      { who: 'thaddeus', text: 'Not this one.' },
      { who: 'ione', text: 'You’ve said that three days running.' },
      { who: 'thaddeus', text: 'Poseidon took our ship in a storm, we crossed the mountains on foot, and Podarkes died. There. It’s remembered. Give me the next.' },
      { who: 'ione', text: 'Then why won’t your hand draw it?' },
    ],
    beats: [
      { title: 'After the wreck', before: 'Five of us came up out of the surf. There was no ship to go back to and a wall of mountains in front, so we climbed.', after: 'The captain cursed Poseidon the whole first day. Podarkes walked beside me and didn’t curse anyone. He kept looking at me as if I were the one who was hurt.' },
      { title: 'What we could carry', before: 'We laid out everything the sea had given back and chose. You learn what a thing weighs when it has to go uphill.', after: 'There was one chart tube, sealed and dry. Podarkes picked it up, looked inside, and put it in his own pack. I saw his face. I asked him nothing.' },
      { title: 'The shelf', before: 'Above the tree line the paths were ice. You picked your direction once, and then the mountain finished the sentence.', after: 'A shepherd lived up there, huge and half blind and older than the road. He gave us milk and told us the pass was no place for men who weren’t speaking to each other.' },
      { title: 'The Bear', before: 'Podarkes showed me the stars he was named for. “She goes round and round,” he said, “and never sets. Good beast. Stays up with you.”', after: '“Whatever it is you’re carrying,” he said, “you can put it down here. I’m a big man. I’ll not fall over.” And I nearly told him.' },
      { title: 'The long traverse', before: 'The boy Straton went on the third day. Seventeen. We heard it and didn’t see it. I had been saying his name wrong all season.', after: 'That’s two, I thought. The storm hadn’t even been a bad one. That is what I have left out, every time I’ve told this. There was hardly any wind.' },
      { title: 'The third verse', before: 'I hummed so the others could follow my voice in the whiteout. I kept losing the place, because I kept hearing what I ought to be saying.', after: 'We struck a reef that was not on the chart. The captain had asked for the coast chart, and I was tired, and I handed him one without looking at the corner.' },
      { title: 'The owl in the corner', before: 'It was my map that sank us. One of the false ones. On the ridge, in the dark, with the wind rising, I finally turned round to tell them.', after: 'The ledge went. He caught me by the collar and threw me back, and there wasn’t time for him to do anything else. “Good chart, boy,” he said. “Fooled me too.” He’d known since the beach. He never told them.' },
    ],
    close: [
      { text: 'Neither of them says anything for a while. Somewhere in the building, a door closes.' },
      { who: 'thaddeus', text: 'Forty years I’ve blamed a god for it.' },
      { who: 'ione', text: 'He forgave you. He said so, as plainly as there was time for.' },
      { who: 'thaddeus', text: 'Yes. That’s the part I couldn’t stand.' },
      { who: 'ione', text: 'There’s someone who pays for all this: the paper, the lamps. He’s in the courtyard. He’s asked how many charts are left.' },
    ],
  },
  {
    name: 'The Ashfallen Isles',
    voyage: 'The road that isn’t written',
    age: 'Twenty-three years old',
    open: [
      { who: 'kadmos', text: 'You won’t know me. That’s all right. I knew you when you were a boy with sand on your knees.' },
      { who: 'thaddeus', text: 'You’re the man who buys the lamp oil.' },
      { who: 'kadmos', text: 'I am. I’m also the last man living who sailed with you, so if there’s ever anything you’d like to hear about, what they sounded like, what Podarkes used to sing, you need only ask.' },
      { text: 'It is a kind offer. Ione, at the shelves, has gone completely still.' },
    ],
    beats: [
      { title: 'Down under the ash', before: 'A lord offered us a ship if we’d fetch him an axe from a palace the mountain had buried. Our guide was a girl called Thessaly with a spool of thread.', after: '“The thread is for you,” she said. “I don’t need it.” Her family had walked that maze for three hundred years. None of them ever drew it.' },
      { title: 'Nine women', before: 'She told us about the nine who used to keep the pattern. Each had a token, and each token was a turning.', after: '“If you write a road down,” Thessaly said, “it belongs to whoever is holding the paper. If you learn it, it belongs to you.” I had been a mapmaker all my life and no one had ever told me that.' },
      { title: 'Something lowing', before: 'There was something alive down there. We heard it breathe. It moved when we moved.', after: 'It was blind, Thessaly said. It had been a calf once, and somebody had shut it in the dark for a god’s sake. It wasn’t evil. It was only very lost, and very large.' },
      { title: 'The thread in the sky', before: 'We slept in a courtyard with no roof. She showed me how her grandmother kept the maze: hung on the stars, a turning to each.', after: 'I learned it in one night. Nikandra tested me until dawn, and every time I got one wrong, she moved a little closer to tell me so.' },
      { title: 'Without the lamp', before: 'The oil ran out on the second level. Thessaly said good. She said I’d been cheating.', after: 'In the dark I found out that I had always been able to do it. You put the road inside you and then you walk about in it. It is the best thing I ever learned. It’s going now, a turning at a time.' },
      { title: 'The fourth verse', before: 'Nikandra asked me whether the tide-song had words. I’d never wondered. I hummed it slowly, and she drew it in the ash with her finger as I went, up and across and down.', after: 'We both looked at what she had drawn. It wasn’t a tune at all. She rubbed it out with her foot before anyone else could see.' },
      { title: 'In, and out again', before: 'There were three seals on the axe, and the blind thing between us and all of them. The way in was the way out. I had to hold it both ways round.', after: 'We left it the gate open. I’ve always been glad of that. The lord got his axe, and we got our ship, and he told us where to be in the spring. A place called Aulis.' },
    ],
    close: [
      { who: 'kadmos', text: 'Lovely work. Two more, I think, and then there’s a last one, isn’t there? East of the Amber Coast. There’s a gap in every chart you ever drew, Thaddeus. Same place every time.' },
      { who: 'thaddeus', text: 'Is there?' },
      { who: 'kadmos', text: 'I’ve looked for it for thirty years. I’m sure it’ll come back to you.' },
      { who: 'ione', text: '(quietly, when he has gone) Did you recognise him?' },
      { who: 'thaddeus', text: 'I counted his rings. A man like that, I thought, never paid for lamp oil in his life without knowing what he’d get for it.' },
    ],
  },
  {
    name: 'The Amber Coast',
    voyage: 'The old debt',
    age: 'Twenty-four years old',
    open: [
      { who: 'thaddeus', text: 'You’ve stopped asking me questions.' },
      { who: 'ione', text: 'I’m frightened of the answers, I think.' },
      { who: 'thaddeus', text: 'You’ve told me something, haven’t you? Something important, and I’ve lost it.' },
      { who: 'ione', text: 'Draw the Amber Coast. Please. Then ask me again.' },
    ],
    beats: [
      { title: 'North', before: 'The new ship had no name. The captain wouldn’t give her one. We went north, where the wind keeps its own calendar.', after: '“You name what you mean to keep,” Aristandros said. He was fifty that year. He had been saying “one more voyage” since before I was born.' },
      { title: 'Amber', before: 'Amber’s only sap that had the patience to turn into something. The traders sold it with small things caught inside.', after: 'Nikandra held one to the light: a gnat, perfect, a thousand years old. “Imagine being remembered that well,” she said. “Imagine not being able to stop.” I bought it for her. It took all I had.' },
      { title: 'The wind’s calendar', before: 'Gusts came round like a dance: one side, then the next. If you’d counted, you could use them. If you hadn’t, they used you.', after: 'He told us what he owed. He’d been wrecked at twenty, and he had bargained: let my men live, and I’ll give up the sea in ten years. The sea had kept its side.' },
      { title: 'The eye', before: 'The captain had a constellation that he said was his. It was the one that never blinked. He’d paid for it with the other one.', after: '“It isn’t that I forgot,” he said. “A debt you’ve forgotten can’t shame you. I remembered it every morning, and went to sea.”' },
      { title: 'Off the edge', before: 'Then the real storm. By the second night we’d been blown off my chart, and then off everyone’s. I had nothing to steer by but lightning.', after: 'The captain took his hands off the steering oar and put mine on it. “I’ve been paying this for twenty years by not paying it,” he shouted. “You take her. Take her home, boy.”' },
      { title: 'The fifth verse', before: 'No stars and no coast. If you can’t see at all, sing. So I sang, and it came to me what Nikandra had drawn in the ash.', after: 'It was a course. It had always been a course. Up is north. My grandmother’s people had put the way home in a song, and she had given it to me, and called it a lullaby.' },
      { title: 'The island', before: 'I steered by the song, through the worst water I ever saw, and I did not look at a chart once, because there was no chart. There never had been.', after: 'It was green, with a spring, and old women mending nets who knew my grandmother’s name. They had been safe three hundred years because nobody had ever drawn them. “Don’t,” said the captain when I reached for my pen. I had already put it away.' },
    ],
    close: [
      { who: 'thaddeus', text: 'That’s what the gap is. That’s what he wants.' },
      { who: 'ione', text: 'Yes.' },
      { who: 'thaddeus', text: 'You knew the island was there.' },
      { who: 'ione', text: 'I was born on it.' },
      { text: 'She takes something from inside her collar: an owl’s feather, so old it is mostly spine.' },
    ],
  },
  {
    name: 'Aulis',
    voyage: 'What the wind cost',
    age: 'Twenty-six years old',
    open: [
      { who: 'ione', text: 'Kadmos wants the last two by the new moon. He’s stopped pretending it’s for the library.' },
      { who: 'thaddeus', text: 'Then we’d better know what it is we’re not telling him.' },
      { who: 'ione', text: 'You’re sharper today.' },
      { who: 'thaddeus', text: 'It’ll pass. Quick. Aulis.' },
    ],
    beats: [
      { title: 'A thousand ships', before: 'A thousand ships on one beach, and no wind. Every king in the world was there, waiting to sail to Troy, and going sour like milk.', after: 'The priests had found the reason. The goddess was angry; she wanted the high king’s daughter. The girl was fourteen. They’d told her she was coming to be married.' },
      { title: 'What they brought', before: 'They had brought wedding things, to keep up the lie: laurel, shields, a new tent. I carried some of it myself.', after: 'I saw her by the water in a saffron dress, asking a soldier what the bridegroom was like. He was looking anywhere but at her. That night Nikandra said, “I can’t.” Nobody asked what she meant.' },
      { title: 'Between the fires', before: 'I walked the camp in the dark to learn it: sentries, dogs, sleeping men. You can chart anything.', after: 'Someone else was walking it too, with a wax tablet, counting. Older, and fatter, in good wool. Kadmos looked straight at me and smiled like a man finding a coin.' },
      { title: 'The deer', before: 'We needed something to burn in her place. The captain said the goddess would send it. Nikandra said the goddess would want help.', after: 'We found the deer at the edge of the wood, already dying, with an arrow in it from some king’s careless son. It let us carry it. I have never been certain about the gods. I’m less certain about that deer.' },
      { title: 'The altar tent', before: 'One tent, one guard, and forty steps of open ground. Podarkes would have picked up the tent.', after: '“Are you the bridegroom?” she asked me. I said no, I was the pilot. She thought about it. “Good,” she said, and took my hand.' },
      { title: 'The sixth verse', before: 'There was only one place in the world no king could follow. Nikandra would take her. Nikandra would need the way, and I could not write it down.', after: 'I sang it to her on the sand, all six verses, until she had it. It took most of the night. It was the only thing I ever gave her that she couldn’t lose. Neither of us said what else we were giving up.' },
      { title: 'Saffron and smoke', before: 'They lit the altar with a deer in a yellow dress. The smoke went up, and the whole camp looked at it. We had until the wind changed.', after: 'The wind changed. A thousand ships cheered. The captain took ours out alone, straight through the fleet, with a yellow cloak at the rail for them to chase. He’d named her at last. I saw it painted on the bow: Timandra. The sea had him by morning. The debt was paid.' },
    ],
    close: [
      { who: 'thaddeus', text: 'And I stayed. Somebody had to be followed. Forty years of being watched, drawing every sea in the world with a hole in it, and an owl in the corner so she’d know I was still here. Still hiding her.' },
      { who: 'ione', text: 'She knew. She used to send for them. She had one over the bed.' },
      { who: 'thaddeus', text: 'Who are you?' },
      { who: 'ione', text: 'There was a child. Nobody could get word to you without someone reading it. My father. He had your ears.' },
      { who: 'ione', text: 'I’ve told you before. This is the fifth time. You’re always so glad.' },
    ],
  },
  {
    name: 'The Unmarked Sea',
    voyage: 'The way home',
    age: 'Now',
    open: [
      { who: 'thaddeus', text: 'The fire. You’ve been very careful not to ask me about the fire.' },
      { who: 'ione', text: 'You were in the wing when I found you. The door was locked, and the key was in your hand.' },
      { who: 'thaddeus', text: 'Raiders usually break the lock.' },
      { who: 'ione', text: 'Yes.' },
      { who: 'thaddeus', text: 'Well. Give me the pen. Let’s find out what I did.' },
    ],
    beats: [
      { title: 'The night of the fire', before: 'Kadmos had bought the library. That was the news that evening. Every chart I ever drew, in one room, and a clever man who only had to lay them side by side and see where they all went quiet.', after: 'So I took a lamp, and I went in, and I locked the door behind me. It was the whole of my life in there. It burned very well. I stood in the middle of it, saying the way home out loud so I’d keep that much: up is north, up is north. Then the smoke got in and took nearly everything else.' },
      { title: 'The owl', before: 'Draw me what’s left, Ione said. Not the sea. Just what’s left, when you shut your eyes.', after: 'An owl. A feather, a river, a bear, a thread, an eye, a deer. It was all still there. It had only been waiting for somebody to put it in order.' },
      { title: 'Home', before: 'No chart, and no ink. Up is north. If you can’t see at all, sing.', after: 'There was a light on the shore, low down, where someone had been told every evening for forty years that it was foolish to leave a lamp out.' },
    ],
    close: [],
  },
];

/** Played after 7-2, before the choice. */
export const THE_OFFER: Line[] = [
  { who: 'kadmos', text: 'One sheet left. I’ll be plain, since you won’t remember it. A king’s daughter who didn’t die means a war that was fought over a lie. There are men who’d pay for proof of it. There are men who’d pay more to see it stay buried, and her too.' },
  { who: 'thaddeus', text: 'And you’d sell to both.' },
  { who: 'kadmos', text: 'I’d sell to the first. Listen to me. In a month you won’t know your own name. I’m the only one who can give it back to you: every voyage, every night, what the Bear sang. I’ll sit with you each morning and tell you who you were, for as long as you live. All I want is one island.' },
  { who: 'ione', text: 'I can’t get home without you. My ship lost the way coming here, and the ones who knew the song are gone, or too old to sail. But I won’t ask. It’s yours. It’s the last thing you’ve got.' },
  { text: 'The sheet is blank. The pen is in his hand. The lamp is beside it.' },
];

export const ENDING_INK: Line[] = [
  { text: 'He draws it. It is the most beautiful chart he has ever made. He puts no owl in the corner.' },
  { who: 'kadmos', text: 'Thank you, old friend.' },
  { text: 'Kadmos keeps his word, which is the worst of it. He comes every morning. He tells it well. There was a boy with sand on his knees, he says, and a captain with one eye.' },
  { who: 'thaddeus', text: 'And a woman. Wasn’t there a woman?' },
  { who: 'kadmos', text: 'Yes. There was.' },
  { text: 'The Atlas is finished, and hangs in the great hall. There is no part of the sea that isn’t on it.' },
  { text: 'But this is only one way to remember it. The sheet is still blank. The lamp is still lit.' },
];

export const ENDING_HOME_BEFORE: Line[] = [
  { text: 'He holds the corner of the blank sheet to the lamp. It takes a moment to catch.' },
  { who: 'kadmos', text: 'You’ll lose it. You old fool, you’ll lose all of it.' },
  { who: 'thaddeus', text: 'I expect so. But I’ll lose it at home.' },
  { who: 'ione', text: 'Grandfather. There’s a boat.' },
];

export const ENDING_HOME: Line[] = [
  { text: 'She is sitting by the lamp, mending a net she doesn’t need to mend. She looks up. She is seventy-one years old.' },
  { who: 'nikandra', text: 'You took your time.' },
  { who: 'thaddeus', text: 'I’m sorry. I think I’m supposed to know you.' },
  { who: 'nikandra', text: 'Yes. Sit down. I’ll tell you about it.' },
  { text: 'Above the bed there is a chart, brown with age, of a sea with a hole in it. In the corner is an owl. He looks at it for a while.' },
  { who: 'thaddeus', text: 'That’s a good chart. It’s wrong, though.' },
  { who: 'nikandra', text: 'I know. It’s how I knew it was yours.' },
  { text: 'A man who can always find his way home is never really lost, no matter how far he sails.' },
];
