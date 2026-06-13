/**
 * Template-based story engine — used as a fallback when Gemini is unavailable.
 * Produces varied, rich stories without requiring an external API.
 */

export interface StoryRequest {
  childName: string;
  age: number;
  readingLevel: string;
  language: string;
  universe: string;
  genre: string;
  mood: string;
  storyStyle: string;
  wordLength: string;
  creativity: number;
  characterName?: string | null;
  moralLesson?: string | null;
  kingdomName?: string | null;
  magicalPowers?: string | null;
}

const UNIVERSE_SETTINGS: Record<string, { worlds: string[]; companions: string[]; challenges: string[]; objects: string[] }> = {
  adventure: {
    worlds: ["Enchanted Forest of Whispers", "Valley of the Golden Wind", "Isle of Forgotten Treasures", "Mountains of the Sky Giants"],
    companions: ["a brave fox named Ember", "a wise old owl named Sage", "a tiny dragon named Spark", "a loyal rabbit named Swift"],
    challenges: ["a bridge guarded by a riddle-loving troll", "a maze that changed shape with every step", "a river that only the pure-hearted could cross", "a locked gate that opened only with kindness"],
    objects: ["a glowing compass that pointed to what mattered most", "an ancient map drawn on a leaf", "a golden feather with magical powers", "a lantern that lit up in the presence of truth"],
  },
  princess: {
    worlds: ["Kingdom of Starlight", "Crystal Palace of the Moon", "Enchanted Rose Garden", "Cloud Castle of the Seven Peaks"],
    companions: ["a gentle unicorn named Pearl", "a cheerful fairy named Twinkle", "a clever parrot named Jewel", "a magical butterfly named Aurora"],
    challenges: ["a spell that had silenced all the birds in the land", "a tower with no stairs and no door", "a princess who had forgotten how to smile", "a kingdom where flowers had stopped blooming"],
    objects: ["a silver mirror that showed the truth", "a crown made of moonbeams", "a rose that granted one wish", "a magical dress woven from starlight"],
  },
  animals: {
    worlds: ["Great Meadow of Paws and Tails", "Whispering Burrow Village", "Sunny Canopy Kingdom", "Misty Pond of Reflections"],
    companions: ["a quick-witted squirrel named Nutmeg", "a kind-hearted elephant named Jumbo", "a playful dolphin named Splash", "a wise tortoise named Elder"],
    challenges: ["a flood that had separated two families", "a drought that threatened the whole forest", "a mysterious illness affecting the smallest creatures", "a lost young animal who couldn't find home"],
    objects: ["a seed that grew into whatever was needed", "an acorn with a map inside", "a shell that carried messages", "a feather that made the bearer brave"],
  },
  fantasy: {
    worlds: ["Realm of the Five Moons", "Dragon's Peak Academy", "Shadow Vale of Ancient Magic", "The Floating Islands of Aetheria"],
    companions: ["a young dragon learning to fly named Ember", "a mischievous sprite named Pip", "a stoic knight named Sir Cedric", "a mysterious sorceress named Lyra"],
    challenges: ["a curse that turned laughter into stone", "an ancient prophecy that only a child could fulfil", "a magical storm threatening the academy", "a stolen artefact from the Hall of Ages"],
    objects: ["a spellbook written in invisible ink", "a staff carved from lightning wood", "a crystal orb showing possible futures", "an enchanted cloak of starlight"],
  },
  "space-science": {
    worlds: ["Planet Luminos in the Andromeda Galaxy", "Space Station Aurora", "The Comet Belt of Wonders", "Moon Base Serenity"],
    companions: ["a friendly robot named Zyx-7", "an alien scientist named Orlo", "a talking hologram named Nova", "a space cat named Cosmo"],
    challenges: ["a meteor shower heading for a peaceful planet", "a broken navigation system in deep space", "a mysterious signal from an unknown world", "a plant disease spreading across a space greenhouse"],
    objects: ["a holographic star map", "a jetpack powered by starlight", "a translator device for alien languages", "a sample of moon rock with strange properties"],
  },
  "hindu-mythology": {
    worlds: ["Sacred banks of the River Ganga", "Forest of the Holy Sages", "Celestial Garden of Indra", "Mount Meru, home of the Gods"],
    companions: ["the mighty Hanuman, full of devotion", "the gentle Ganesha, remover of obstacles", "the wise sage Narada", "the divine Garuda, lord of birds"],
    challenges: ["a demon who had stolen the light from the sun", "a drought caused by a prideful king", "a test of courage set by Lord Shiva", "a riddle posed by the goddess Saraswati"],
    objects: ["a lotus flower blessed by Goddess Lakshmi", "a divine arrow given by Lord Rama", "a sacred conch shell of Lord Vishnu", "a clay lamp lit by Goddess Durga"],
  },
  bible: {
    worlds: ["The Garden of Eden", "The Holy Land of Canaan", "The Great Desert of Sinai", "The Village of Bethlehem"],
    companions: ["a faithful shepherd boy", "a wise elder who knew many parables", "a guardian angel sent to help", "a kind innkeeper with a warm heart"],
    challenges: ["a community divided by distrust", "a long journey through a dangerous desert", "a drought threatening the harvest", "a child lost and afraid in a crowded city"],
    objects: ["a shepherd's staff that guided the way", "a lantern that never ran out of oil", "five small loaves of bread and two fish", "a cloak of many colours"],
  },
  "moral-educational": {
    worlds: ["Sunshine Valley Primary School", "Happy Harbour Town", "Rainbow Bridge Community", "Meadowbrook Neighbourhood"],
    companions: ["a new student who needed a friend", "a teacher with a heart full of stories", "a grandparent with years of wisdom", "a younger sibling who looked up to them"],
    challenges: ["a classmate being left out at playtime", "a misunderstanding that caused hurt feelings", "a chance to cheat that tested honesty", "a community garden that needed everyone's help"],
    objects: ["a notebook full of kind notes", "a jar of 'courage coins' collected for good deeds", "a painted rock with an inspiring message", "a recipe passed down through generations"],
  },
};

const MORALS: Record<string, string> = {
  adventure: "True courage is not the absence of fear, but doing what is right even when you're afraid.",
  princess: "Real beauty comes from a kind heart and a generous spirit.",
  animals: "No matter how small you are, your kindness can make a big difference in the world.",
  fantasy: "The greatest magic of all is the love we carry in our hearts.",
  "space-science": "Curiosity and kindness together can solve any problem, no matter how far from home you are.",
  "hindu-mythology": "Devotion, courage, and a pure heart can overcome any obstacle.",
  bible: "Love your neighbour as yourself, and you will never walk alone.",
  "moral-educational": "When we help each other, everyone becomes stronger and happier.",
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildTemplateStory(req: StoryRequest): { title: string; content: string } {
  const hero = req.characterName || req.childName;
  const settings = UNIVERSE_SETTINGS[req.universe] ?? UNIVERSE_SETTINGS["adventure"];
  const world = req.kingdomName || pick(settings.worlds);
  const companion = pick(settings.companions);
  const challenge = pick(settings.challenges);
  const magicObject = pick(settings.objects);
  const moral = req.moralLesson || MORALS[req.universe] || MORALS["adventure"];

  const isBeginnerLevel = req.readingLevel === "beginner";
  const isAdvancedLevel = req.readingLevel === "advanced";

  const title = `${hero} and the ${pick(["Magical", "Secret", "Great", "Wonderful", "Brave"])} ${pick(["Quest", "Journey", "Adventure", "Discovery", "Mystery"])} of ${world}`;

  const opening = isBeginnerLevel
    ? `Once upon a time, there was a child named ${hero}. ${hero} lived near ${world}. ${hero} loved to explore and dream big dreams.`
    : isAdvancedLevel
    ? `In the golden age when wonder still walked hand in hand with the everyday, there lived a remarkable child named ${hero}, whose home lay at the very edge of ${world} — a place where the ordinary world ended and something far more extraordinary began.`
    : `Once upon a time, in a land not too far from here, there lived a curious and kind-hearted child named ${hero}. ${hero}'s home sat right at the edge of the magnificent ${world}, a magical place full of wonders waiting to be discovered.`;

  const setup = isBeginnerLevel
    ? `One sunny morning, ${hero} found ${magicObject}. It was very special. ${hero} knew this was the start of something amazing.`
    : isAdvancedLevel
    ? `One extraordinary morning — the kind where the air itself seemed to hum with possibility — ${hero} stumbled upon something that would change everything: ${magicObject}. As ${hero} reached out to touch it, the world seemed to hold its breath.`
    : `One morning, while exploring near ${world}, ${hero} discovered something astonishing — ${magicObject}. ${hero}'s heart leapt with excitement. Somehow, ${hero} knew that this was the beginning of a great adventure.`;

  const meetingCompanion = isBeginnerLevel
    ? `Soon, ${hero} met ${companion}. "I will help you," said the companion. ${hero} was so happy to have a friend.`
    : isAdvancedLevel
    ? `It was not long before ${hero} crossed paths with none other than ${companion}. The meeting felt destined — as though the whole of ${world} had conspired to bring them together at precisely this moment. "I have been waiting for someone like you," the companion said softly.`
    : `Before long, ${hero} met ${companion}, who had been watching from a distance. "You found it," the companion said with a warm smile. "I think we were meant to meet today. Together, we can face anything."`;

  const challengePart = isBeginnerLevel
    ? `But there was a problem. There was ${challenge}. It looked very hard. ${hero} felt a little scared. But ${hero} took a deep breath and tried.`
    : isAdvancedLevel
    ? `Their path, however, was not without peril. Standing between them and their goal was ${challenge} — a test that had defeated many brave souls before. ${hero} studied the obstacle carefully, heart hammering, knowing that brute force alone would not prevail here.`
    : `Their journey soon led them to ${challenge}. ${hero} felt a flutter of nervousness — this was the hardest thing ${hero} had ever faced. But taking a deep breath, ${hero} remembered all the good things that had brought them here.`;

  const magicPowers = req.magicalPowers
    ? ` Using the special power of ${req.magicalPowers}, ${hero} found the strength to push forward.`
    : "";

  const resolution = isBeginnerLevel
    ? `${hero} thought hard.${magicPowers} Then ${hero} had a great idea. ${hero} used kindness and a brave heart. It worked! Everyone cheered.`
    : isAdvancedLevel
    ? `Drawing upon every lesson, every act of courage, every whisper of wisdom from the companion, ${hero} found the answer — not in power or cleverness alone, but in the quiet certainty of a good heart.${magicPowers} The moment the solution became clear, the whole of ${world} seemed to breathe a sigh of relief.`
    : `${hero} thought carefully, remembering what the companion had said. Then — like a spark of light in the dark — the answer came.${magicPowers} With courage and cleverness, ${hero} overcame the challenge. The air seemed to sparkle with joy.`;

  const ending = isBeginnerLevel
    ? `${hero} went home happy. The adventure was over, but the memories would last forever. The End.\n\nMoral: ${moral}`
    : isAdvancedLevel
    ? `As the sun dipped below the horizon, painting the sky above ${world} in shades of rose and amber, ${hero} headed home — heart full, soul changed. The adventure had tested everything ${hero} had, and in doing so, had revealed who ${hero} truly was. The End.\n\nMoral: ${moral}`
    : `As the golden sun began to set over ${world}, ${hero} headed home with a heart full of joy. The adventure had been greater than anything ${hero} had ever dreamed — and the most wonderful part was knowing that there would always be more adventures to come. The End.\n\nMoral: ${moral}`;

  const content = [opening, setup, meetingCompanion, challengePart, resolution, ending].join("\n\n");

  return { title, content };
}

export function generateFallbackStory(req: StoryRequest): { title: string; content: string } {
  return buildTemplateStory(req);
}
