import type { Profile } from "@workspace/db";

interface StoryRequest {
  profile: Profile;
  universe: string;
  genre: string;
  mood: string;
  storyStyle: string;
  wordLength: string;
  creativity?: number | null;
  characterName?: string | null;
  characterType?: string | null;
  moralLesson?: string | null;
  kingdomName?: string | null;
  magicalPowers?: string | null;
}

const MOODS = {
  peaceful: "calm, gentle, and soothing",
  funny: "humorous, lighthearted, and full of silly moments",
  exciting: "thrilling, fast-paced, and adventurous",
  educational: "informative, curious, and full of learning",
  emotional: "heartwarming, touching, and meaningful",
  inspirational: "uplifting, motivating, and full of hope",
};

const READING_LEVELS = {
  beginner: "Use very simple words and short sentences. Explain things clearly.",
  intermediate: "Use descriptive language and moderate vocabulary.",
  advanced: "Use rich vocabulary, vivid imagery, and complex story arcs.",
};

const UNIVERSE_THEMES: Record<string, { setting: string; characters: string; moral?: string }> = {
  adventure: {
    setting: "a magical world of exploration and discovery",
    characters: "brave explorers, talking animals, and magical creatures",
    moral: "courage and friendship",
  },
  princess: {
    setting: "an enchanted kingdom of fairy tales",
    characters: "brave princesses, wise queens, friendly dragons, and magical fairies",
    moral: "kindness, courage, and self-confidence",
  },
  "hindu-mythology": {
    setting: "the ancient world of Bharata where gods and heroes walk among mortals",
    characters: "divine heroes, wise sages, brave warriors, and celestial beings",
    moral: "dharma, devotion, truth, and compassion",
  },
  bible: {
    setting: "the lands of the Bible where miracles and faith guide the way",
    characters: "faithful heroes, wise shepherds, and compassionate teachers",
    moral: "love, kindness, forgiveness, and faith",
  },
  "moral-educational": {
    setting: "a vibrant community full of friendly neighbors and wonderful lessons",
    characters: "curious children, wise elders, and helpful friends",
    moral: "honesty, kindness, responsibility, and friendship",
  },
};

const ADVENTURE_STORIES = [
  (name: string, age: number) => ({
    title: `${name} and the Enchanted Forest`,
    content: `Once upon a time, in a village nestled between rolling green hills and a sparkling river, there lived a child named ${name}. At ${age} years old, ${name} was known throughout the village for having the most curious eyes — eyes that always searched the horizon for something wonderful.

One golden morning, ${name} noticed something extraordinary: a single firefly dancing in broad daylight near the edge of the Enchanted Forest. Everyone knew the forest was magical, but no one had ventured inside for a hundred years.

"Follow me," the firefly seemed to whisper, blinking its soft light.

${name}'s heart beat fast with excitement. Taking a deep breath, ${name} stepped under the emerald canopy of ancient trees. The moment the first foot touched the forest floor, the trees began to glow with a soft, golden light.

"Hello, brave traveler," said a voice. ${name} spun around to find a fox with fur the color of autumn leaves sitting on a mossy log. "I am Finn the Fox. I've been waiting for a child brave enough to enter."

"Waiting for me?" ${name} asked with wide eyes.

"The forest is under a sleeping spell," Finn explained, his amber eyes kind and wise. "The Great Crystal at the heart of the forest keeps all living things here asleep during the day. Only a child with a pure heart can awaken it."

Together, ${name} and Finn journeyed deeper. They crossed a bridge made of woven moonbeams, climbed steps carved into a giant oak, and solved a riddle posed by a talking river.

At last, they reached the Great Crystal — a magnificent gem the size of a watermelon, glowing faintly purple. Around it, hundreds of woodland creatures lay curled in enchanted slumber.

"Place your hand on it," Finn whispered. "And think of something you love most in the world."

${name} thought of home, of laughter, of all the friends waiting back in the village. With a warm smile, ${name} placed both hands on the crystal.

It burst into a rainbow of light! Birds sang, squirrels leaped, butterflies exploded from every flower. The Enchanted Forest erupted in joyful life.

"Thank you, ${name}!" the animals called out in a chorus of grateful voices.

The forest gifted ${name} a single golden feather — a token that would always help find the way home, no matter how far the adventure led.

That evening, as ${name} walked back into the village with the feather glowing softly in one hand and Finn trotting alongside, ${name} realized something wonderful: the greatest adventures begin the moment you decide to be brave.

And every night after that, when the stars came out, ${name} would look toward the Enchanted Forest and smile — because magic, it turned out, had been there all along, just waiting to be discovered.

**The End**

*Lesson: Courage opens the door to the most wonderful adventures.*`,
  }),
  (name: string, age: number) => ({
    title: `${name} and the Sky Pirates`,
    content: `High above the clouds where the wind sings and the sun is always bright, there floated a city called Aetheria. Its buildings were made of hardened cloud, its streets paved with compressed starlight. And living there, ${age}-year-old ${name} had always dreamed of sailing the open sky.

But one morning, something terrible happened: the Sky Compass — the ancient device that kept Aetheria from drifting off course — had been stolen by the notorious Sky Pirates!

"We'll drift into the Eternal Storm!" cried the city's captain.

${name} knew what had to be done.

Racing to the old harbor, ${name} found a small but plucky airship called the Zephyr — a vessel the color of sunset, with sails made of woven clouds. The ship's navigator was a small mechanical owl named Cogs, whose golden eyes saw through fog and clouds alike.

"Ready for adventure?" Cogs asked, adjusting his brass goggles.

"Always," said ${name}.

They followed the pirates' trail — a faint shimmer of stolen starlight across the sky. Through the Whispering Canyons, past the Rainbow Falls that cascaded upward instead of down, and into the territory of the Cloud Whale, a magnificent creature as big as a mountain.

The Cloud Whale was blocking their path, his great sad eyes full of worry. "The pirates took my song," he rumbled. "Without it, I cannot find my family."

${name} thought quickly. "The pirates took things from everyone. If we get the Compass back, maybe we can find your song too."

The Cloud Whale smiled — a slow, gentle spreading of vast lips — and blew them forward with a breath that filled their sails and sent the Zephyr soaring.

At the Pirates' Fortress — a tangle of metal and old ships anchored to a rogue thundercloud — ${name} hatched a clever plan. Instead of fighting, ${name} walked right up to the Pirate Captain, a grizzled old woman with seven earrings and a parrot made of lightning.

"You're not really pirates," ${name} said calmly. "You're collectors. You keep beautiful things because you're lonely."

The Captain blinked. No one had ever said that before.

"We could be friends instead," ${name} offered. "Real friends are better than stolen treasures."

Silence. Then, slowly, the Captain reached into her coat and pulled out the Sky Compass — and a small glass jar containing a haunting, beautiful melody.

The Cloud Whale's song.

As the Zephyr sailed home with both treasures restored, the Sky Pirates sailed alongside as a convoy of friends, their flags now showing not a skull, but a rising sun.

Aetheria was saved. And far below, the Cloud Whale's joyful song rolled across the sky like thunder made of music.

${name} stood at the bow of the Zephyr, wind in hair, heart full of wonder, and smiled at the infinite sky ahead.

**The End**

*Lesson: Kindness and understanding are stronger than any weapon.*`,
  }),
];

const PRINCESS_STORIES = [
  (name: string, kingdom: string) => ({
    title: `${name} and the Kingdom of Starlight`,
    content: `In the Kingdom of ${kingdom}, where silver towers rose into cotton-candy clouds and the streets were lit by captured stars, there lived a princess named ${name}. She was known for her brilliant mind, her kind heart, and her unruly hair that refused to stay under any crown.

One winter evening, a great problem fell upon the kingdom: the stars were going dark. One by one, the lights that had guided travelers, fishermen, and dreamers for a thousand years began to flicker and fade.

The Royal Astronomers scratched their heads. The Royal Magicians waved their wands uselessly. The Royal Advisors advised nothing helpful at all.

But Princess ${name} had been listening — really listening — to the oldest gardener in the palace, a wrinkled woman named Nana Wren who had tended the star-flowers for seventy years.

"Stars don't go dark," Nana Wren had once said, "unless they're forgotten."

${name} thought about this. She climbed to the tallest tower, not with magic or weapons, but with a blanket, a cup of cocoa, and a notebook. She stayed up all night, writing down the stories behind each star — the fisherman's star, the dreaming child's star, the traveler's star.

As she wrote each story, something magical happened: the star she wrote about began to glow again.

By dawn, she had filled the notebook. The sky blazed with light, brighter than it had ever been.

The citizens of ${kingdom} came out of their homes, tilting their faces up in wonder.

"How did you do it?" they asked their princess.

"I remembered them," ${name} said simply. "Every star is a story. When we forget the stories, the stars fade. When we tell them again, they shine."

From that day forward, the Kingdom of ${kingdom} made a new tradition: every night, before bed, every family would sit together and tell one story — of something good that happened, something brave someone did, something kind and beautiful in the world.

And the stars? They blazed all night, every night, forever after.

**The End**

*Lesson: Stories and memories are powerful magic — never let them fade.*`,
  }),
];

const HINDU_MYTHOLOGY_STORIES = [
  (name: string, age: number) => ({
    title: `${name} and the Wisdom of Lord Ganesha`,
    content: `Long, long ago in a beautiful village surrounded by mango trees and lotus ponds, there lived a young child named ${name}, who was ${age} years old. ${name} was cheerful and good-hearted, but there was one thing that troubled the child greatly: a big problem that seemed impossible to solve.

The village's only well had run dry, and without water, the crops would wither and the people would go hungry. The village elders had tried everything, but nothing worked.

One evening, as ${name} sat by the old banyan tree feeling hopeless, something wonderful happened. The leaves rustled, and in a flash of golden light, the beloved elephant-headed god Lord Ganesha appeared — round, cheerful, holding a modak sweet, his eyes full of ancient wisdom and warm humor.

"Dear child," Lord Ganesha said in a voice like a thousand temple bells, "I see your troubles. But do you know — every great problem has a solution hidden inside it, like a seed inside a fruit."

"But I have searched everywhere," ${name} said.

Lord Ganesha smiled, his gentle eyes crinkling. "Tell me, what do you love most about this village?"

${name} thought carefully. "The mango trees. And the sound the river makes — though it is far away."

"Ah," said Lord Ganesha, pleased. "Then you already know the answer. What brings water from a mountain to a valley?"

"Channels," ${name} said slowly. "A channel dug through the earth..."

"Now the seed grows!" Lord Ganesha laughed with great joy.

Energized by this wisdom, ${name} gathered the village children. Together, they planned and dug a small channel from the faraway river, through the soft earth, right to the center of the village. The adults watched in amazement as their children worked with determination and joy.

When the water finally rushed through the channel and filled the dry well, the whole village erupted in celebration.

"We did it!" the children cheered.

That night, ${name} looked up at the stars and offered a quiet thank-you to Lord Ganesha — not for solving the problem, but for showing ${name} that the answer was already there, waiting to be found.

**Om Shri Ganeshaya Namah**

**The End**

*Lesson from Lord Ganesha: Every obstacle removed with wisdom, patience, and effort makes us stronger. Look inside every problem — the solution is already there.*`,
  }),
];

const BIBLE_STORIES = [
  (name: string) => ({
    title: `${name} Learns the Way of the Good Samaritan`,
    content: `In a sun-warmed village where fig trees grew beside dusty roads and market days were full of color and laughter, there lived a young child named ${name}. Everyone in the village knew each other — or so ${name} thought.

One afternoon, while walking home from the market with a basket of fresh bread, ${name} came upon a stranger sitting beside the road. The stranger was tired, hungry, and lost — a traveler from a distant land who spoke a different language and wore different clothes.

Some of the other children walked past quickly, pretending not to see. "He is not from our village," they said. "Not our problem."

But ${name} stopped.

The stranger looked up with relieved eyes as ${name} sat down beside him, offered water from a clay jug, and shared the bread from the basket.

They couldn't speak the same words, but they shared smiles, and somehow that was enough.

${name} helped the stranger find the road to the next town, drew a map in the dust, and pointed the way clearly.

The stranger placed his hand on his heart, eyes shining with gratitude, and said words ${name} didn't understand — but the meaning was crystal clear.

That evening, ${name}'s grandmother heard the story. She took ${name}'s hands in hers and said softly, "Do you know what you did today, little one?"

${name} shook a head.

"You loved your neighbor," Grandmother said. "And do you know who your neighbor is?"

"The stranger on the road," ${name} said.

Grandmother smiled. "Anyone who needs your kindness — that is your neighbor. You showed the world how to love today."

${name} looked out at the darkening sky, at the first stars appearing above the fig trees, and felt a warm glow in the heart that had nothing to do with the fading sun.

**The End**

*Lesson: Love your neighbor as yourself — and remember, everyone is your neighbor.*`,
  }),
];

const MORAL_STORIES = [
  (name: string) => ({
    title: `${name} and the Honest Choice`,
    content: `${name} was just an ordinary child living in a perfectly ordinary neighborhood — except for one thing. On the corner of Maple Street, there was a small community garden where everyone grew vegetables and flowers together.

One Saturday morning, ${name} was helping weed the garden when something glittery caught the eye. Pushing aside some leaves, ${name} found a small, gold coin — the kind used in the neighborhood's monthly treasure hunt game.

The treasure hunt was the biggest event of the year. Finding this coin meant winning the grand prize: a shiny new bicycle.

${name}'s heart jumped. No one had seen! ${name} could keep the coin and say nothing.

But then ${name} noticed old Mr. Chen, the retired schoolteacher who organized every treasure hunt, sitting on his garden bench looking troubled. "I must have dropped my lucky coin somewhere in the garden," he was muttering. "I've had it since I was a child."

${name} looked at the coin again. It wasn't a treasure hunt coin after all — it was much older, worn smooth with years of being carried in a pocket.

Walking over, ${name} held out the coin. "Is this what you're looking for?"

Mr. Chen's face transformed from worry to pure joy. He clasped the coin in both hands. "Oh my! Yes! My father gave me this when I was your age. I thought it was gone forever!"

He looked at ${name} with warm, wondering eyes. "You could have kept it. I would never have known."

"But I would have known," ${name} said simply.

Mr. Chen smiled so broadly his eyes disappeared into wrinkles. "Sit with me," he said. And for the rest of that golden afternoon, he told ${name} the most wonderful stories about his father, and his father's father, and where the coin had been across a whole century of life.

${name} went home that evening richer than any treasure hunt could have made possible — with a full heart, a new friend, and a story to carry for life.

**The End**

*Lesson: Honesty is its own reward — and it opens doors to unexpected gifts.*`,
  }),
];

export function generateStory(req: StoryRequest): { title: string; content: string; choices?: string[] } {
  const { profile, universe, characterName, kingdomName } = req;
  const name = characterName || profile.name;
  const kingdom = kingdomName || "Starlight";

  let result: { title: string; content: string };

  switch (universe) {
    case "princess":
      result = PRINCESS_STORIES[0](name, kingdom);
      break;
    case "hindu-mythology":
      result = HINDU_MYTHOLOGY_STORIES[0](name, profile.age);
      break;
    case "bible":
      result = BIBLE_STORIES[0](name);
      break;
    case "moral-educational":
      result = MORAL_STORIES[0](name);
      break;
    default: {
      const idx = Math.floor(Math.random() * ADVENTURE_STORIES.length);
      result = ADVENTURE_STORIES[idx](name, profile.age);
    }
  }

  const creativity = req.creativity ?? 0.7;
  const includeChoices = creativity > 0.5 && req.storyStyle === "adventure";

  const choices = includeChoices
    ? [
        "Explore the mysterious cave nearby",
        "Help a new friend in need",
        "Follow the strange music in the wind",
        "Return home and tell everyone what happened",
      ]
    : undefined;

  return { ...result, choices };
}

export function generateTitle(req: Omit<StoryRequest, "profile"> & { profileName: string }): string {
  return `A Magical Story for ${req.profileName}`;
}
