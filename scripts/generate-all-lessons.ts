import * as fs from 'fs';
import * as path from 'path';

const outDir = path.resolve('supabase/content/lessons');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

interface Step {
  minutes: number;
  do: { en: string; mr: string };
  say: { en: string; mr: string };
}

interface SkillLessonDef {
  id: string;
  skill_id: string;
  variant: 'A' | 'B';
  duration_min: number;
  materials_level: 'none' | 'slate' | 'cards';
  title: string;
  goal: string;
  material: string;
  steps: Array<[number, string, string]>; // [minutes, do, say]
  check: string;
  if_struggling: string;
  if_ahead: string;
  tip?: string;
}

const skillLessons: SkillLessonDef[] = [
  // R0-01 A & B
  {
    id: 'R0-01-A',
    skill_id: 'R0-01',
    variant: 'A',
    duration_min: 15,
    materials_level: 'none',
    title: 'Clap the Rhymes and Sounds',
    goal: 'Today we will listen carefully to rhyming sounds and clapping rhythm.',
    material: 'None required (clapping and singing voices)',
    steps: [
      [3, 'Sing a familiar local nursery rhyme with hand claps.', 'Listen to how the ending words sound alike.'],
      [4, 'Say two words like cat/bat or jal/fal. Ask kids to clap if they rhyme.', 'Do these sound like twins?'],
      [4, 'Call out three words where one does not rhyme. Children spot the odd one out.', 'Which word does not belong in the family?'],
      [4, 'Have children pair up and create their own silly rhyming pair.', 'Find a rhyming friend for your word!']
    ],
    check: 'Give each child two words and ask if they rhyme.',
    if_struggling: 'Use exaggerated hand claps on the rhyming syllable.',
    if_ahead: 'Ask child to supply a third rhyming word.',
    tip: 'Sing with enthusiasm to encourage hesitant children.'
  },
  {
    id: 'R0-01-B',
    skill_id: 'R0-01',
    variant: 'B',
    duration_min: 15,
    materials_level: 'none',
    title: 'Echo Sounds in Nature',
    goal: 'Repeat ending animal and environmental sounds to practice phonemic awareness.',
    material: 'Natural objects (leaves, twigs)',
    steps: [
      [3, 'Make animal sounds and have children echo back.', 'Repeat after me: Chiv-chiv, Cow-cow.'],
      [4, 'Introduce rhythm beats using dry twigs.', 'Tap once for each sound you hear.'],
      [4, 'Call out child names and emphasize first and last syllables.', 'Whose name has the same ending beat?'],
      [4, 'Circle rhyme game: pass a twig and say a sound.', 'Pass the twig and echo the sound!']
    ],
    check: 'Verify child can echo back 3 distinct rhyming sounds.',
    if_struggling: 'Keep to 2-sound repetitions.',
    if_ahead: 'Ask child to invent a sound rhythm for the class to repeat.'
  },

  // R0-02 A & B
  {
    id: 'R0-02-A',
    skill_id: 'R0-02',
    variant: 'A',
    duration_min: 15,
    materials_level: 'slate',
    title: 'Trace and Find the First 10 Letters',
    goal: 'Recognise and name the first 10 foundational letters.',
    material: 'Slates, chalk or sticks in sand',
    steps: [
      [3, 'Write 3 letters clearly on the volunteer slate.', 'Look at this shape, this is Ka.'],
      [4, 'Trace letters in the air using big arm gestures.', 'Sky-write with your finger pointing high.'],
      [4, 'Children draw the letters on their slate or in smooth sand.', 'Draw your letter big and clear.'],
      [4, 'Letter jump: point to a letter and children call its sound.', 'Jump when you see your letter!']
    ],
    check: 'Point to 3 random letters on slate; child names at least 2.',
    if_struggling: 'Focus on only 2 distinct letters with contrasting shapes.',
    if_ahead: 'Have child write letters from memory.'
  },
  {
    id: 'R0-02-B',
    skill_id: 'R0-02',
    variant: 'B',
    duration_min: 15,
    materials_level: 'slate',
    title: 'Letter Hunt with Pebbles',
    goal: 'Identify letters by matching stone outlines on the ground.',
    material: 'Slates, small pebbles',
    steps: [
      [3, 'Draw 3 big letters on ground with chalk.', 'Who can find the round letter?'],
      [4, 'Children outline the drawn letters with pebbles.', 'Place stones along the line.'],
      [4, 'Volunteer calls a letter sound; child steps onto that letter.', 'Step onto Ma!'],
      [4, 'Pairs test each other with slate drawings.', 'Test your partner on two letters.']
    ],
    check: 'Ask child to step on 2 named letters correctly.',
    if_struggling: 'Hold the child hand while tracing the pebble path.',
    if_ahead: 'Ask child to name words beginning with each letter.'
  },

  // R0-03 A & B
  {
    id: 'R0-03-A',
    skill_id: 'R0-03',
    variant: 'A',
    duration_min: 15,
    materials_level: 'slate',
    title: 'Recognise the Remaining Letters',
    goal: 'Expand letter recognition across the full foundational alphabet.',
    material: 'Slate and chalk',
    steps: [
      [3, 'Introduce 3 new letter shapes alongside familiar ones.', 'Notice how this letter has a tail.'],
      [4, 'Model sound and shape connection.', 'Say the sound while your chalk moves down.'],
      [4, 'Children practice on slate.', 'Write three copies on your slate.'],
      [4, 'Quick flash check in pairs.', 'Show your partner your best letter.']
    ],
    check: 'Child identifies 4 out of 5 letters shown.',
    if_struggling: 'Group letters with similar visual motifs.',
    if_ahead: 'Ask child to write letters without visual prompt.'
  },
  {
    id: 'R0-03-B',
    skill_id: 'R0-03',
    variant: 'B',
    duration_min: 15,
    materials_level: 'none',
    title: 'Body Alphabet Shapes',
    goal: 'Make letter shapes with arms and bodies to solidify letter memory.',
    material: 'Open ground',
    steps: [
      [3, 'Show letter shape; volunteer poses arms to match.', 'Can your arms bend like this letter?'],
      [4, 'Children create body letters in pairs.', 'Work together to build the letter.'],
      [4, 'Class guessing game: guess what letter the pair made.', 'What letter are they showing?'],
      [4, 'Finger write on partner back gently; partner guesses.', 'Feel the stroke and guess the letter.']
    ],
    check: 'Child names letter formed by volunteer.',
    if_struggling: 'Stick to straight-line letters first.',
    if_ahead: 'Have child teach a letter pose to a peer.'
  },

  // R0-04 A & B
  {
    id: 'R0-04-A',
    skill_id: 'R0-04',
    variant: 'A',
    duration_min: 15,
    materials_level: 'slate',
    title: 'Match Letters to First Sounds of Picture Words',
    goal: 'Connect starting sounds of everyday objects to written letters.',
    material: 'Slate with simple drawings (sun, tree, pot)',
    steps: [
      [3, 'Draw a simple pot (Matka) and say the starting sound.', 'What is the very first sound in Matka?'],
      [4, 'Children point to the matching letter on their slate.', 'Find the letter M for Matka.'],
      [4, 'Look around room: point to objects and name first letter.', 'What letter does door start with?'],
      [4, 'Partner challenge: draw an object, partner writes first letter.', 'Draw a fruit and trade slates.']
    ],
    check: 'Given 3 drawn objects, child writes or points to correct first letter.',
    if_struggling: 'Elongate the first phoneme: Mmm-atka.',
    if_ahead: 'Ask for other words starting with the same sound.'
  },
  {
    id: 'R0-04-B',
    skill_id: 'R0-04',
    variant: 'B',
    duration_min: 15,
    materials_level: 'none',
    title: 'Object Basket Sound Match',
    goal: 'Physical object sound association with drawn letters.',
    material: 'Pebble, leaf, stick, bottle cap',
    steps: [
      [3, 'Place 4 natural items in center circle.', 'Name each object out loud.'],
      [4, 'Draw 4 corresponding letters on ground.', 'Match each object to its letter house.'],
      [4, 'Children run and place the item by its starting letter.', 'Place the leaf near L!'],
      [4, 'Review together and sound out each match.', 'Does leaf start with La? Yes!']
    ],
    check: 'Child matches 2 objects to correct initial sound letter.',
    if_struggling: 'Limit to 2 contrasting objects.',
    if_ahead: 'Include objects with less common initial sounds.'
  },

  // R1-01 A & B (Required by guide)
  {
    id: 'R1-01-A',
    skill_id: 'R1-01',
    variant: 'A',
    duration_min: 12,
    materials_level: 'slate',
    title: 'Read Two-Letter Words',
    goal: 'Blend two consonant/vowel sounds together to read short words.',
    material: 'Slate and chalk',
    steps: [
      [2, 'Show 3 picture words using two letters.', 'See the two letters side by side.'],
      [3, 'Blend sounds aloud: say each letter, slide them together.', 'Say each letter, then slide them together.'],
      [3, 'Children trace and read each word on slate.', 'Slide your finger under the word as you read.'],
      [2, 'Pair word hunt around the room or slates.', 'Find the word Ghar on your friend slate.'],
      [2, 'Quick check reading 3 words each.', 'Read these two words for me.']
    ],
    check: 'Ask each child to read 3 two-letter words aloud.',
    if_struggling: 'Slow down the slide: keep first sound singing until second joins.',
    if_ahead: 'Introduce a third word and ask child to make a sentence.'
  },
  {
    id: 'R1-01-B',
    skill_id: 'R1-01',
    variant: 'B',
    duration_min: 12,
    materials_level: 'none',
    title: 'Step and Slide Word Blending',
    goal: 'Physical stepping to blend two sounds into a word.',
    material: 'Chalk marks on ground',
    steps: [
      [2, 'Draw two boxes on ground with a letter in each.', 'Step on box one, then box two.'],
      [3, 'Child hops from box 1 to 2 while vocalizing sounds.', 'Hop and blend: K...a... Ka!'],
      [4, 'All children say the blended word together.', 'What word did they make?'],
      [3, 'Pairs take turns setting up new two-letter combinations.', 'Switch letters for your friend.']
    ],
    check: 'Child reads 2 blended words accurately.',
    if_struggling: 'Hold child hand during the hop.',
    if_ahead: 'Ask child to change the second letter and re-read.'
  },

  // R1-02 A & B
  {
    id: 'R1-02-A',
    skill_id: 'R1-02',
    variant: 'A',
    duration_min: 15,
    materials_level: 'slate',
    title: 'Read Three-Letter Words',
    goal: 'Blend three letters to read familiar words.',
    material: 'Slates, chalk',
    steps: [
      [3, 'Write a 3-letter word (e.g. Kam-al, Ghar-a).', 'First two letters slide, then the third joins.'],
      [4, 'Sound-slide demonstration with volunteer finger.', 'Follow my finger across the three sounds.'],
      [4, 'Children write and read in pairs.', 'Read aloud to your partner.'],
      [4, 'Word bingo on slates.', 'Circle the word that matches the picture.']
    ],
    check: 'Child reads 3 three-letter words independently.',
    if_struggling: 'Break into two parts: blend first two, then add third.',
    if_ahead: 'Ask child to write the word without copying.'
  },
  {
    id: 'R1-02-B',
    skill_id: 'R1-02',
    variant: 'B',
    duration_min: 15,
    materials_level: 'none',
    title: 'Three Clap Word Building',
    goal: 'Hear and read three sounds in sequence.',
    material: 'Open circle',
    steps: [
      [3, 'Clap three times for a 3-letter word.', 'One clap for each sound: K-A-M.'],
      [4, 'Three children stand holding letter cards or air letters.', 'Together you are a word!'],
      [4, 'Group sounds it out left to right.', 'Read the trio together.'],
      [4, 'Swap positions and see if new words form.', 'Can we rearrange to make a new sound?']
    ],
    check: 'Child sounds out 2 three-letter words.',
    if_struggling: 'Keep middle vowel constant.',
    if_ahead: 'Ask for a sentence using the word.'
  },

  // R1-03 A & R1-04 A
  {
    id: 'R1-03-A',
    skill_id: 'R1-03',
    variant: 'A',
    duration_min: 15,
    materials_level: 'slate',
    title: 'Read Familiar Words from Signs and Names',
    goal: 'Recognise community words (bus, school, village name).',
    material: 'Slate with drawn signposts',
    steps: [
      [3, 'Show word for School (Shala) on slate.', 'Where do you see this word in our village?'],
      [4, 'Highlight familiar letters in the word.', 'You already know this first letter!'],
      [4, 'Children copy sign word onto slate.', 'Decorate your school sign.'],
      [4, 'Read road signs in a mock village walk game.', 'What does this shop sign say?']
    ],
    check: 'Child reads 2 out of 3 community words.',
    if_struggling: 'Use visual symbol next to the word.',
    if_ahead: 'Ask child what other signs they see on the road.'
  },
  {
    id: 'R1-04-A',
    skill_id: 'R1-04',
    variant: 'A',
    duration_min: 15,
    materials_level: 'slate',
    title: 'Write Own Name and Five Words',
    goal: 'Write own first name and five mastered vocabulary words.',
    material: 'Slate and chalk',
    steps: [
      [3, 'Volunteer writes child first name on their slate.', 'This is your special name in letters.'],
      [4, 'Child traces over the name with chalk.', 'Follow the lines of your name.'],
      [4, 'Write name independently below the model.', 'Now write your name all by yourself.'],
      [4, 'Add two small words next to the name.', 'Write your favorite word beside your name.']
    ],
    check: 'Child writes own first name clearly.',
    if_struggling: 'Guide child hand for the first letter.',
    if_ahead: 'Have child write a classmate name.'
  },

  // M0-01 A & B
  {
    id: 'M0-01-A',
    skill_id: 'M0-01',
    variant: 'A',
    duration_min: 15,
    materials_level: 'none',
    title: 'Count Objects Up to 5',
    goal: 'Touch and count small collections up to 5 items.',
    material: 'Pebbles, leaves or sticks',
    steps: [
      [3, 'Place 5 stones in a row. Touch and count aloud.', 'One, two, three, four, five.'],
      [4, 'Children make their own set of 3, 4, or 5 stones.', 'Show me 4 stones in a straight line.'],
      [4, 'Scramble the stones: count again.', 'Does the number change when we mix them? No!'],
      [4, 'Show fingers: child matches with stones.', 'Count 3 stones to match my 3 fingers.']
    ],
    check: 'Ask child to count 4 stones placed in front of them.',
    if_struggling: 'Move counted stones into a separate box/cup.',
    if_ahead: 'Ask: what happens if we add one more?'
  },
  {
    id: 'M0-01-B',
    skill_id: 'M0-01',
    variant: 'B',
    duration_min: 15,
    materials_level: 'none',
    title: 'Clap and Jump Counting to 5',
    goal: 'Physical kinesthetic counting up to 5.',
    material: 'Open space',
    steps: [
      [3, 'Clap 1, 2, 3, 4, 5 with energetic rhythm.', 'Count each clap loud and clear.'],
      [4, 'Children take 5 giant steps forward while counting.', 'Step and count together.'],
      [4, 'Volunteer claps a secret number (1 to 5); child calls count.', 'How many claps did you hear?'],
      [4, 'In pairs: one claps, the other counts.', 'Take turns being the clapper and the counter.']
    ],
    check: 'Child correctly counts 4 claps.',
    if_struggling: 'Clap slowly with distinct pauses.',
    if_ahead: 'Ask child to jump backward while counting down 5 to 1.'
  },

  // M0-02 A & B
  {
    id: 'M0-02-A',
    skill_id: 'M0-02',
    variant: 'A',
    duration_min: 15,
    materials_level: 'slate',
    title: 'Count to 9 and Recognise Numerals 1 to 9',
    goal: 'Connect spoken counts 1-9 to written digits on slate.',
    material: 'Slates, chalk, stones',
    steps: [
      [3, 'Write digits 1 to 9 on slate; say names aloud.', 'Here are our numbers from 1 to 9.'],
      [4, 'Place matching count of stones beside each written digit.', 'Put 3 stones next to number 3.'],
      [4, 'Children draw circles on their slate to match numbers called.', 'Draw 6 circles beside number 6.'],
      [4, 'Number dash: volunteer says a number, children point on slate.', 'Point to number 7!']
    ],
    check: 'Show digit 8; ask child to name it and count 8 stones.',
    if_struggling: 'Keep to 1 through 5 before adding 6 through 9.',
    if_ahead: 'Ask child to write numerals in order from 1 to 9.'
  },
  {
    id: 'M0-02-B',
    skill_id: 'M0-02',
    variant: 'B',
    duration_min: 15,
    materials_level: 'none',
    title: 'Number Hopscotch 1 to 9',
    goal: 'Kinesthetic numeral recognition with ground chalk grid.',
    material: 'Chalk grid 1-9 drawn on ground',
    steps: [
      [3, 'Draw 9 numbered squares in path on ground.', 'Look at the numbers on our path.'],
      [4, 'Volunteer calls a number; child hops to that square.', 'Hop directly to number 4!'],
      [4, 'Child hops from 1 to 9 counting out loud on every hop.', 'Hop and count: 1, 2, 3...'],
      [4, 'Partner game: toss pebble on a number, name it, hop to it.', 'Toss your pebble and name the square.']
    ],
    check: 'Child hops to 2 requested numbers accurately.',
    if_struggling: 'Allow walking instead of hopping to focus on the numeral.',
    if_ahead: 'Have child hop in reverse order 9 to 1.'
  },

  // M0-03 A & M0-04 A
  {
    id: 'M0-03-A',
    skill_id: 'M0-03',
    variant: 'A',
    duration_min: 15,
    materials_level: 'none',
    title: 'Compare: More, Less, Same',
    goal: 'Compare two piles of objects using mathematical language.',
    material: 'Pebbles or seeds',
    steps: [
      [3, 'Make two unequal piles of stones (e.g. 6 and 2).', 'Which pile has more stones?'],
      [4, 'Pair stones one-to-one to verify difference.', 'Line them up side by side to see which has extras.'],
      [4, 'Make two equal piles (4 and 4).', 'These have the same number of stones.'],
      [4, 'Children challenge partner: make a pile with less.', 'Make a pile that has less than mine.']
    ],
    check: 'Show piles of 5 and 3; child identifies which has more.',
    if_struggling: 'Use visibly large differences (7 vs 2).',
    if_ahead: 'Ask: how many more stones does the bigger pile have?'
  },
  {
    id: 'M0-04-A',
    skill_id: 'M0-04',
    variant: 'A',
    duration_min: 15,
    materials_level: 'none',
    title: 'One More, One Less; Order 1 to 9',
    goal: 'Understand successive numbers and ordering 1 to 9.',
    material: 'Stones and slates',
    steps: [
      [3, 'Show 4 stones. Add one more stone.', 'Four stones, one more makes five.'],
      [4, 'Show 6 stones. Take one away.', 'Six stones, take one away leaves five.'],
      [4, 'Children build staircases of stones: 1, 2, 3, 4, 5.', 'Look at our stone staircase going up!'],
      [4, 'Quick quiz: what comes right after 6? Right before 6?', 'What is one more than 7?']
    ],
    check: 'Ask child: what is one more than 4? What is one less than 8?',
    if_struggling: 'Always demonstrate physically with stone additions.',
    if_ahead: 'Ask for two more and two less.'
  },

  // M1-01 A & B
  {
    id: 'M1-01-A',
    skill_id: 'M1-01',
    variant: 'A',
    duration_min: 15,
    materials_level: 'slate',
    title: 'Count to 30 and Read Numbers 10 to 30',
    goal: 'Extend counting fluency up to 30 and read two-digit numbers.',
    material: 'Slates, chalk',
    steps: [
      [3, 'Count rhythmically together from 10 to 30.', 'Ten, eleven, twelve... up to thirty.'],
      [4, 'Write numbers 10 to 20 on slate. Notice the 1 in tens place.', 'What digit is at the front of eighteen?'],
      [4, 'Children write numbers 21 to 30.', 'Write the twenties row on your slate.'],
      [4, 'Number callout: call 24, children circle on slate.', 'Find and circle twenty-four!']
    ],
    check: 'Show written cards/slate of 16 and 28; child reads both.',
    if_struggling: 'Emphasize the rhythm of teens (11-19).',
    if_ahead: 'Continue counting to 40.'
  },
  {
    id: 'M1-01-B',
    skill_id: 'M1-01',
    variant: 'B',
    duration_min: 15,
    materials_level: 'none',
    title: 'Circle Counting to 30 with Claps',
    goal: 'Auditory and collaborative counting to 30.',
    material: 'Open circle',
    steps: [
      [3, 'Stand in circle. First child says 1, next says 2, around.', 'Pass the count around our circle.'],
      [4, 'Special rule: clap on every ten (10, 20, 30).', 'When you reach ten, say the number and clap!'],
      [4, 'Speed round: count smoothly from 15 to 30.', 'Smooth and steady counting.'],
      [4, 'Volunteer calls starting number, child continues next 3.', 'Start at 22 and count three forward.']
    ],
    check: 'Child continues sequence starting from 18 to 23.',
    if_struggling: 'Allow volunteer to prompt with the tens word.',
    if_ahead: 'Ask child to count backward from 20 to 10.'
  },

  // M1-02 A & B (M1-02-A is explicitly specified in guide Section 8.5)
  {
    id: 'M1-02-A',
    skill_id: 'M1-02',
    variant: 'A',
    duration_min: 15,
    materials_level: 'none',
    title: 'Make Tens with Stones',
    goal: 'Today we will group things in tens and read numbers up to 30.',
    material: '30 small stones or seeds per group (or dots drawn on a slate)',
    steps: [
      [2, 'Show 10 stones and count them together out loud.', 'This is one group of ten.'],
      [4, 'Children make their own piles of 10 from a heap. Walk around.', 'How many piles do you have?'],
      [4, 'Show 2 piles and 3 loose stones. Write 23 on the slate.', 'Two tens and three ones. That is twenty-three.'],
      [3, 'In pairs, one child makes a number up to 30, the other reads it. Swap.', 'Make a number for your friend to read.'],
      [2, 'Clap game: say a number, children show the tens and ones with stones.', 'Show me seventeen!']
    ],
    check: 'Ask each child to show 17 with stones. Mark Got it, Practising or Needs help.',
    if_struggling: 'Stay with 10 to 20 and use fewer stones.',
    if_ahead: 'Go up to 50 and let the child write each number on the slate.',
    tip: 'If children are shy, start with a counting song.'
  },
  {
    id: 'M1-02-B',
    skill_id: 'M1-02',
    variant: 'B',
    duration_min: 15,
    materials_level: 'slate',
    title: 'Bundles of Ten Sticks',
    goal: 'Bundle ten sticks with string/grass to represent tens place.',
    material: 'Dry sticks, blades of grass or rubber bands',
    steps: [
      [3, 'Count 10 sticks and tie them into a bundle.', 'Ten single sticks become one bundle of ten.'],
      [4, 'Children tie their own bundle of 10.', 'Count carefully: exactly ten in your bundle.'],
      [4, 'Represent numbers: 1 bundle and 4 loose sticks = 14.', 'One ten bundle and four loose ones.'],
      [4, 'Partner challenge: show bundles, partner writes digit on slate.', 'Write what you see in tens and ones.']
    ],
    check: 'Child shows 2 bundles and 5 loose sticks for 25.',
    if_struggling: 'Count the bundle sticks together again to verify.',
    if_ahead: 'Create 3 bundles for 30.'
  },

  // M1-03 A & M1-04 A
  {
    id: 'M1-03-A',
    skill_id: 'M1-03',
    variant: 'A',
    duration_min: 15,
    materials_level: 'slate',
    title: 'Read and Write Numbers Up to 99',
    goal: 'Master reading and writing any two-digit number.',
    material: 'Slates and chalk',
    steps: [
      [3, 'Write 47 on slate: 4 tens and 7 ones.', 'Four in tens place, seven in ones place.'],
      [4, 'Children write numbers from dictation (e.g. 52, 68).', 'Listen: fifty-two. Write it on your slate.'],
      [4, 'Mystery digit: cover ones digit, children guess.', 'If tens is 6, what number could this be?'],
      [4, 'Pair slate exchange: write three numbers for partner.', 'Read your partner numbers aloud.']
    ],
    check: 'Child writes 73 and reads 84 without error.',
    if_struggling: 'Keep reference chart on volunteer slate.',
    if_ahead: 'Ask: what is 10 more than 47?'
  },
  {
    id: 'M1-04-A',
    skill_id: 'M1-04',
    variant: 'A',
    duration_min: 15,
    materials_level: 'slate',
    title: 'Compare and Order Two-Digit Numbers',
    goal: 'Determine which two-digit number is larger by comparing tens digit first.',
    material: 'Slates, chalk',
    steps: [
      [3, 'Write 34 and 52 side by side.', 'Look at the tens place first: 5 tens beats 3 tens.'],
      [4, 'What if tens are equal? (45 vs 48).', 'Tens are tied, so we check the ones digit.'],
      [4, 'Children order three numbers from smallest to largest.', 'Order 18, 54, 32 from smallest to biggest.'],
      [4, 'Greater than game: point mouth to larger number.', 'Draw the hungry crocodile mouth opening to the bigger number!']
    ],
    check: 'Child compares 61 and 59, correctly picking 61.',
    if_struggling: 'Use bundles/stones to visualize.',
    if_ahead: 'Ask child to order 5 numbers in ascending order.'
  }
];

// Write all skill lessons
for (const s of skillLessons) {
  const lesson = {
    id: s.id,
    kind: 'skill',
    skill_id: s.skill_id,
    variant: s.variant,
    duration_min: s.duration_min,
    materials_level: s.materials_level,
    status: 'draft',
    content: {
      title: { en: s.title, mr: '' },
      goal: { en: s.goal, mr: '' },
      materials: [{ en: s.material, mr: '' }],
      steps: s.steps.map(([minutes, doAct, sayAct]) => ({
        minutes,
        do: { en: doAct, mr: '' },
        say: { en: sayAct, mr: '' }
      })),
      check: { en: s.check, mr: '' },
      if_struggling: { en: s.if_struggling, mr: '' },
      if_ahead: { en: s.if_ahead, mr: '' },
      tips: s.tip ? [{ en: s.tip, mr: '' }] : [{ en: 'Praise effort and participation.', mr: '' }]
    }
  };
  fs.writeFileSync(path.join(outDir, `${s.id}.json`), JSON.stringify(lesson, null, 2));
}

// 3 Welcome lessons (duration: 5 min)
const welcomeLessons = [
  {
    id: 'WELCOME-01',
    title: 'Circle Song & Greeting Ritual',
    steps: [
      [2, 'Gather children in a cheerful circle; sing the VATSALYA greeting song.', 'Namaste friends! Welcome to our learning circle.'],
      [2, 'Take attendance with high-fives or handshakes.', 'Answer with a big smile when you hear your name.'],
      [1, 'Review our 3 community norms: we listen, we try, we help.', 'Today we listen, we try our best, and we help our friends.']
    ]
  },
  {
    id: 'WELCOME-02',
    title: 'Clap and Rhyme Roll Call',
    steps: [
      [2, 'Begin with three rhythmic group claps.', 'One, two, three, eyes on me!'],
      [2, 'Call out each child name with a rhyming word.', 'Namaste! Ready to learn today?'],
      [1, 'State today goal in one joyful sentence.', 'Today we will make our brains stronger with new skills!']
    ]
  },
  {
    id: 'WELCOME-03',
    title: 'Good Morning Energy Shake',
    steps: [
      [2, 'Shake hands high, shake hands low, stand tall.', 'Shake out the sleep and get ready to learn.'],
      [2, 'Take roll call by passing the talking stone.', 'Pass the stone and say your favorite word.'],
      [1, 'Remind children: every mistake is proof that we are learning.', 'Mistakes are welcome here; we learn together!']
    ]
  }
];

for (const w of welcomeLessons) {
  const lesson = {
    id: w.id,
    kind: 'welcome',
    skill_id: null,
    variant: 'A',
    duration_min: 5,
    materials_level: 'none',
    status: 'draft',
    content: {
      title: { en: w.title, mr: '' },
      steps: w.steps.map(([minutes, doAct, sayAct]) => ({
        minutes,
        do: { en: doAct, mr: '' },
        say: { en: sayAct, mr: '' }
      })),
      tips: [{ en: 'Make sure every child feels seen and welcomed.', mr: '' }]
    }
  };
  fs.writeFileSync(path.join(outDir, `${w.id}.json`), JSON.stringify(lesson, null, 2));
}

// 4 Warmup lessons (duration: 10 min)
const warmupLessons = [
  {
    id: 'WARMUP-01',
    title: 'Counting Claps & Rhythm Jump',
    steps: [
      [3, 'Volunteer claps a beat pattern (e.g. 2 claps, 1 stomp).', 'Listen to the pattern and repeat.'],
      [4, 'Children copy the pattern in unison.', 'Clap-clap-stomp! Together now.'],
      [3, 'Call out quick numbers 1 to 10; kids show matching fingers.', 'Show me 7 fingers fast!']
    ]
  },
  {
    id: 'WARMUP-02',
    title: 'I Spy with Initial Sounds',
    steps: [
      [3, 'Volunteer looks around the room/ground.', 'I spy with my little eye something starting with P...'],
      [4, 'Children guess objects in the environment.', 'Is it pebble? Is it pot?'],
      [3, 'Let a child take the lead as the spy.', 'Now you choose a secret starting sound.']
    ]
  },
  {
    id: 'WARMUP-03',
    title: 'Number Hopscotch Quick Sprint',
    steps: [
      [3, 'Children take turns hopping along ground numbers.', 'Hop on the odd numbers!'],
      [4, 'Call numbers out of order; children freeze on call.', 'Freeze on number 5!'],
      [3, 'High energy stretch to finish warmup.', 'Reach high like a coconut tree!']
    ]
  },
  {
    id: 'WARMUP-04',
    title: 'Action Rhyme Simon Says',
    steps: [
      [3, 'Simon says touch your knees, Simon says count to 3.', 'Follow Simon only when Simon says!'],
      [4, 'Incorporate math and letter shapes into commands.', 'Simon says shape your body like letter T.'],
      [3, 'Breathe in deep and focus for core lesson.', 'Take a deep breath and sit in our learning circle.']
    ]
  }
];

for (const wm of warmupLessons) {
  const lesson = {
    id: wm.id,
    kind: 'warmup',
    skill_id: null,
    variant: 'A',
    duration_min: 10,
    materials_level: 'none',
    status: 'draft',
    content: {
      title: { en: wm.title, mr: '' },
      steps: wm.steps.map(([minutes, doAct, sayAct]) => ({
        minutes,
        do: { en: doAct, mr: '' },
        say: { en: sayAct, mr: '' }
      })),
      tips: [{ en: 'Keep the pace fast and playful.', mr: '' }]
    }
  };
  fs.writeFileSync(path.join(outDir, `${wm.id}.json`), JSON.stringify(lesson, null, 2));
}

// 3 Practice lessons (duration: 10 min)
const practiceLessons = [
  {
    id: 'PRACTICE-01',
    title: 'Pair Buddy Reading & Catch-up',
    steps: [
      [3, 'Pair stronger reader with a peer who was absent or needs support.', 'Read your 3 words to your buddy.'],
      [4, 'Buddies alternate reading and pointing.', 'Listen patiently while your friend reads.'],
      [3, 'Volunteer walks around offering encouragement and stars on slates.', 'Wonderful effort together!']
    ]
  },
  {
    id: 'PRACTICE-02',
    title: 'Number Partner Stone Exchange',
    steps: [
      [3, 'Each pair takes 20 pebbles.', 'Split your pebbles into tens and ones.'],
      [4, 'One child builds a quantity; partner counts and checks.', 'Verify your partner count.'],
      [3, 'Celebrate team work with group cheer.', 'Give your partner a double high-five.']
    ]
  },
  {
    id: 'PRACTICE-03',
    title: 'Draw and Tell Story Practice',
    steps: [
      [3, 'Children draw one object from today lesson on slate.', 'Draw what you learned today.'],
      [4, 'Tell your partner the story of your drawing.', 'Explain your picture in your own home language.'],
      [3, 'Hold up slates for a whole-group showcase.', 'Look at all our brilliant slates!']
    ]
  }
];

for (const pr of practiceLessons) {
  const lesson = {
    id: pr.id,
    kind: 'practice',
    skill_id: null,
    variant: 'A',
    duration_min: 10,
    materials_level: 'none',
    status: 'draft',
    content: {
      title: { en: pr.title, mr: '' },
      steps: pr.steps.map(([minutes, doAct, sayAct]) => ({
        minutes,
        do: { en: doAct, mr: '' },
        say: { en: sayAct, mr: '' }
      })),
      tips: [{ en: 'Pair absent children with a buddy for gentle catch-up.', mr: '' }]
    }
  };
  fs.writeFileSync(path.join(outDir, `${pr.id}.json`), JSON.stringify(lesson, null, 2));
}

// 3 Wrapup lessons (duration: 5 min)
const wrapupLessons = [
  {
    id: 'WRAPUP-01',
    title: 'One Thing I Learned Today',
    steps: [
      [2, 'Sit in circle: each child shares one word or number they learned.', 'What is one new thing you learned today?'],
      [2, 'Volunteer delivers quick praise for effort and teamwork.', 'You all tried hard and helped each other.'],
      [1, 'Preview tomorrow exciting activity and farewell cheer.', 'Tomorrow we will count up to 50! See you tomorrow.']
    ]
  },
  {
    id: 'WRAPUP-02',
    title: 'Exit Ticket Quick Question',
    steps: [
      [2, 'Each child answers one rapid question before packing slate.', 'Show me 3 fingers, or read this one letter.'],
      [2, 'Children collect stones and wipe slates clean.', 'Leave our teaching spot neat and clean.'],
      [1, 'Closing song and dismissal.', 'Safe journey home, keep practising!']
    ]
  },
  {
    id: 'WRAPUP-03',
    title: 'High Five Gratitude Circle',
    steps: [
      [2, 'Turn to partner and say thank you for learning together.', 'Thank your learning partner.'],
      [2, 'Volunteer gives high five to each child.', 'You are brilliant! Keep learning.'],
      [1, 'Final group chant.', 'VATSALYA: Every child matters!']
    ]
  }
];

for (const wr of wrapupLessons) {
  const lesson = {
    id: wr.id,
    kind: 'wrapup',
    skill_id: null,
    variant: 'A',
    duration_min: 5,
    materials_level: 'none',
    status: 'draft',
    content: {
      title: { en: wr.title, mr: '' },
      steps: wr.steps.map(([minutes, doAct, sayAct]) => ({
        minutes,
        do: { en: doAct, mr: '' },
        say: { en: sayAct, mr: '' }
      })),
      tips: [{ en: 'End with positive affirmation and praise for effort.', mr: '' }]
    }
  };
  fs.writeFileSync(path.join(outDir, `${wr.id}.json`), JSON.stringify(lesson, null, 2));
}

console.log(`Successfully generated ${skillLessons.length + welcomeLessons.length + warmupLessons.length + practiceLessons.length + wrapupLessons.length} lessons in ${outDir}`);
