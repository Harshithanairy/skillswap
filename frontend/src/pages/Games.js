import React, { useState, useEffect, useRef, useCallback } from 'react';
import './Games.css';

// ─── FULL QUESTION BANKS (large pool — shuffled every play) ───────────────────

const ALL_QUESTIONS = {
  easy: [
    { q: 'What does HTML stand for?', options: ['Hyper Text Markup Language','High Tech Modern Language','Home Tool Markup Language','Hyperlink Text Mode Language'], answer: 0 },
    { q: 'Which tag creates a paragraph in HTML?', options: ['<div>','<span>','<p>','<br>'], answer: 2 },
    { q: 'What does CSS stand for?', options: ['Creative Style Syntax','Cascading Style Sheets','Computer Style System','Core Styling Script'], answer: 1 },
    { q: 'Which language runs in the browser?', options: ['Python','Java','JavaScript','Ruby'], answer: 2 },
    { q: 'What is a URL?', options: ['A type of font','A web address','A programming error','A file format'], answer: 1 },
    { q: 'What does "www" stand for?', options: ['World Wide Web','World Web Works','Wide World Website','Web World Works'], answer: 0 },
    { q: 'Which company makes the iPhone?', options: ['Samsung','Google','Apple','Microsoft'], answer: 2 },
    { q: 'What does a browser do?', options: ['Compiles code','Displays web pages','Stores files','Sends emails'], answer: 1 },
    { q: 'What is a pixel?', options: ['A programming error','The smallest unit of a digital image','A type of file','A network protocol'], answer: 1 },
    { q: 'What does "copy-paste" mean in coding?', options: ['Compile code','Reuse existing code','Delete files','Run a program'], answer: 1 },
    { q: 'What is a variable in programming?', options: ['A fixed number','A named storage for data','A type of loop','A function'], answer: 1 },
    { q: 'Which of these is a programming language?', options: ['Excel','PowerPoint','Python','Photoshop'], answer: 2 },
    { q: 'What does "bug" mean in programming?', options: ['A fast program','An error in code','A security feature','A database'], answer: 1 },
    { q: 'What is Wi-Fi?', options: ['A type of cable','Wireless internet connection','A programming language','A database'], answer: 1 },
    { q: 'What does "download" mean?', options: ['Send files to a server','Copy files from internet to device','Delete files','Create files'], answer: 1 },
    { q: 'What is a folder in computing?', options: ['A type of font','A container to organise files','A network device','A programming term'], answer: 1 },
  ],
  medium: [
    { q: 'What does API stand for?', options: ['App Program Interface','Application Programming Interface','Automated Program Integrator','App Process Integration'], answer: 1 },
    { q: 'Which is a NoSQL database?', options: ['MySQL','PostgreSQL','MongoDB','SQLite'], answer: 2 },
    { q: 'What does "git commit" do?', options: ['Deletes code','Saves a snapshot of changes','Pushes to GitHub','Creates a branch'], answer: 1 },
    { q: 'What does npm stand for?', options: ['Node Package Manager','New Program Module','Network Protocol Manager','Node Program Module'], answer: 0 },
    { q: 'Which is a frontend framework?', options: ['Django','Laravel','React','Flask'], answer: 2 },
    { q: 'What does JSON stand for?', options: ['Java Syntax Object Notation','JavaScript Object Notation','Java Standard Output Node','JavaScript Online Notation'], answer: 1 },
    { q: 'What is responsive design?', options: ['Fast loading websites','Design that adapts to screen size','Animated interfaces','Server-side rendering'], answer: 1 },
    { q: 'What is a REST API?', options: ['A sleeping program','An architectural style for web services','A type of database','A CSS framework'], answer: 1 },
    { q: 'What is a "container" in Docker?', options: ['A database','A lightweight isolated runtime environment','A CSS component','A cloud server'], answer: 1 },
    { q: 'What does "async" mean in JavaScript?', options: ['Runs code faster','Code that does not block execution','A loop type','A CSS property'], answer: 1 },
    { q: 'What is "version control"?', options: ['Controlling app versions for users','Tracking changes to code over time','A deployment strategy','A database schema'], answer: 1 },
    { q: 'What does SSL stand for?', options: ['Secure Script Language','Secure Sockets Layer','System Script Link','Standard Script Layer'], answer: 1 },
    { q: 'What is a "pull request"?', options: ['Downloading code','Proposing code changes for review','Deleting a branch','Merging databases'], answer: 1 },
    { q: 'What is "state" in React?', options: ['CSS styling','Data that changes over time in a component','A type of hook','A file format'], answer: 1 },
    { q: 'What is "localhost"?', options: ['A remote server','Your own computer as a server','A type of database','A cloud platform'], answer: 1 },
    { q: 'What does HTTP stand for?', options: ['HyperText Transfer Protocol','High Tech Transfer Protocol','HyperText Text Process','Hosted Transfer Protocol'], answer: 0 },
  ],
  hard: [
    { q: 'What is the time complexity of binary search?', options: ['O(n)','O(n²)','O(log n)','O(1)'], answer: 2 },
    { q: 'What is a closure in JavaScript?', options: ['A way to end a loop','A function with access to its outer scope','A CSS property','A type of promise'], answer: 1 },
    { q: 'What does CORS stand for?', options: ['Cross Origin Resource Sharing','Client Origin Request System','Cross Object Resource System','Client Object Routing Service'], answer: 0 },
    { q: 'In React, what does useEffect cleanup do?', options: ['Removes the component','Runs before the next effect or unmount','Clears state','Re-renders the component'], answer: 1 },
    { q: 'What is the CAP theorem about?', options: ['CSS Animation Properties','Consistency, Availability, Partition tolerance','Code Architecture Patterns','Client API Protocol'], answer: 1 },
    { q: 'Which HTTP method is idempotent but not safe?', options: ['GET','POST','PUT','PATCH'], answer: 2 },
    { q: 'What is memoization?', options: ['Memory management technique','Caching function results for same inputs','A type of recursion','JavaScript memory leak'], answer: 1 },
    { q: 'What is a WebSocket?', options: ['A browser plugin','Full-duplex communication over TCP','A CSS layout tool','A type of API'], answer: 1 },
    { q: 'What is "event bubbling" in JavaScript?', options: ['Creating events','Events propagating up the DOM tree','Removing events','Async event handling'], answer: 1 },
    { q: 'What is the difference between == and === in JS?', options: ['No difference','=== checks type and value, == only value','== is faster','=== is only for numbers'], answer: 1 },
    { q: 'What is a "race condition"?', options: ['A performance benchmark','Bug when outcome depends on timing of events','A sorting algorithm','A UI animation'], answer: 1 },
    { q: 'What is "dependency injection"?', options: ['Adding npm packages','Passing dependencies into a class/function','A CSS technique','A database pattern'], answer: 1 },
    { q: 'What does "idempotent" mean in APIs?', options: ['Fast response','Same result no matter how many times called','Encrypted request','Cached request'], answer: 1 },
    { q: 'What is "tree shaking" in bundlers?', options: ['Sorting components','Removing unused code from the bundle','Building a component tree','CSS optimization'], answer: 1 },
    { q: 'What is the purpose of a "load balancer"?', options: ['Speeds up database queries','Distributes traffic across multiple servers','Compresses files','Manages authentication'], answer: 1 },
    { q: 'What is "eventual consistency" in databases?', options: ['Data is never consistent','All nodes will eventually have the same data','Only one node has data','Real-time consistency'], answer: 1 },
  ],
};

const ALL_CHILL = {
  easy: [
    { q: 'Which animal is known as the "king of the jungle"?', options: ['Tiger','Elephant','Lion','Cheetah'], answer: 2, funFact: '🦁 Lions live in groups called prides of up to 40 lions — they\'re the only truly social big cats!' },
    { q: 'What color is the sky on a clear day?', options: ['Green','Blue','Purple','Orange'], answer: 1, funFact: '🌤 The sky looks blue because of Rayleigh scattering — blue light bounces off air molecules more than other colors!' },
    { q: 'How many colors are in a rainbow?', options: ['5','6','7','8'], answer: 2, funFact: '🌈 Rainbows are actually full circles! You usually only see a half because the ground blocks the rest.' },
    { q: 'What is the largest ocean on Earth?', options: ['Atlantic','Indian','Arctic','Pacific'], answer: 3, funFact: '🌊 The Pacific Ocean could hold all of Earth\'s continents inside it and still have room to spare!' },
    { q: 'Which planet is closest to the Sun?', options: ['Venus','Earth','Mercury','Mars'], answer: 2, funFact: '☀️ Mercury is closest but Venus is hotter — because Venus has a thick atmosphere that traps heat like a greenhouse!' },
    { q: 'How many legs does a spider have?', options: ['6','8','10','12'], answer: 1, funFact: '🕷 Spiders have 8 legs AND up to 8 eyes! Their silk is stronger than steel wire of the same thickness.' },
    { q: 'What is the capital of France?', options: ['Rome','Berlin','Paris','Madrid'], answer: 2, funFact: '🗼 The Eiffel Tower was supposed to be torn down after 20 years but was saved because it worked as a radio tower!' },
    { q: 'Which fruit is known to keep doctors away?', options: ['Banana','Apple','Orange','Mango'], answer: 1, funFact: '🍎 Apples float in water because 25% of their volume is air — that\'s why you can bob for apples!' },
    { q: 'How many continents are on Earth?', options: ['5','6','7','8'], answer: 2, funFact: '🌍 The continents were all one giant landmass called Pangaea about 335 million years ago — they slowly drifted apart!' },
    { q: 'What animal has the longest neck?', options: ['Elephant','Giraffe','Camel','Horse'], answer: 1, funFact: '🦒 A giraffe\'s neck can be up to 6 feet long — but it has the same number of neck bones as a human: just 7!' },
    { q: 'What is the tallest mountain on Earth?', options: ['K2','Kangchenjunga','Mount Everest','Makalu'], answer: 2, funFact: '🏔 Mount Everest grows about 4mm taller every year because of the tectonic plates slowly pushing it upward!' },
    { q: 'Which is the fastest land animal?', options: ['Lion','Horse','Cheetah','Ostrich'], answer: 2, funFact: '🐆 A cheetah can go from 0 to 60 mph in just 3 seconds — faster than most sports cars!' },
  ],
  medium: [
    { q: 'What is the speed of light (approx)?', options: ['100,000 km/s','200,000 km/s','300,000 km/s','400,000 km/s'], answer: 2, funFact: '⚡ Sunlight takes 8 minutes to reach Earth. When you look at the Sun, you\'re seeing it as it was 8 minutes ago!' },
    { q: 'Which element has the symbol "Au"?', options: ['Silver','Gold','Aluminum','Argon'], answer: 1, funFact: '🥇 "Au" comes from the Latin "Aurum". All the gold ever mined would fit into just 3.5 Olympic swimming pools!' },
    { q: 'How many bones are in the human body?', options: ['106','206','306','406'], answer: 1, funFact: '🦴 Babies are born with ~270 bones. Many fuse together — adults have only 206. You literally have fewer bones than as a baby!' },
    { q: 'What gas do plants absorb from the air?', options: ['Oxygen','Nitrogen','Carbon Dioxide','Hydrogen'], answer: 2, funFact: '🌿 One large tree absorbs 48 pounds of CO₂ per year and releases enough oxygen for 4 people to breathe for a day!' },
    { q: 'Which country has the most natural lakes?', options: ['USA','Russia','Brazil','Canada'], answer: 3, funFact: '🍁 Canada has over 60% of the world\'s lakes — more than 3 million! That\'s more than the rest of the world combined.' },
    { q: 'What is the hardest natural substance on Earth?', options: ['Ruby','Diamond','Quartz','Sapphire'], answer: 1, funFact: '💎 Diamond is the hardest but can be smashed by a hammer. Hardness (scratch resistance) and toughness are completely different!' },
    { q: 'How long does it take Earth to orbit the Sun?', options: ['265 days','300 days','365.25 days','400 days'], answer: 2, funFact: '🌍 That extra 0.25 day is why we add a leap day every 4 years. Without it, our calendar would drift by 6 hours annually!' },
    { q: 'Which country invented chess?', options: ['China','Egypt','India','Greece'], answer: 2, funFact: '♟ "Checkmate" comes from the Persian "shah mat" meaning "the king is dead". Chess originated in India around the 6th century!' },
    { q: 'What percentage of Earth is covered by water?', options: ['51%','61%','71%','81%'], answer: 2, funFact: '🌊 Despite 71% being water, 96.5% of that is salt water in oceans. Only about 3% is fresh water!' },
    { q: 'How many hearts does an octopus have?', options: ['1','2','3','4'], answer: 2, funFact: '🐙 An octopus has 3 hearts — 2 pump blood to the gills, 1 pumps it to the body. They also have blue blood!' },
    { q: 'What is the most spoken language in the world?', options: ['English','Spanish','Mandarin Chinese','Hindi'], answer: 2, funFact: '🗣 Mandarin is spoken by ~1.3 billion people as a native language. But English is the most widely spoken TOTAL (native + second language)!' },
    { q: 'What is the largest planet in our solar system?', options: ['Saturn','Uranus','Neptune','Jupiter'], answer: 3, funFact: '🪐 Jupiter is so massive that all other planets in our solar system could fit inside it — with room to spare!' },
  ],
  hard: [
    { q: 'What percentage of the ocean has been explored?', options: ['About 5%','About 25%','About 50%','About 80%'], answer: 0, funFact: '🌊 We know more about Mars than our own ocean floors. The deep sea remains one of Earth\'s greatest unexplored frontiers!' },
    { q: 'How many dimensions does a tesseract have?', options: ['2','3','4','5'], answer: 2, funFact: '🧊 A tesseract is a 4D cube. Just as a cube has 6 square faces, a tesseract has 8 cubic cells. Our brains can\'t truly visualize it!' },
    { q: 'What is the Fibonacci sequence rule?', options: ['Primes only','Each number is sum of the two before it','Squares of integers','Random numbers'], answer: 1, funFact: '🐚 Fibonacci appears everywhere in nature — sunflower seeds, nautilus shells, pine cones, and even spiral galaxies!' },
    { q: 'Which planet has the most moons?', options: ['Jupiter','Saturn','Uranus','Neptune'], answer: 1, funFact: '🪐 Saturn has 146 confirmed moons as of 2024 — the most of any planet. Some are smaller than a city!' },
    { q: 'What is quantum entanglement?', options: ['Particles speeding up','Particles linked so measuring one instantly affects the other','A type of gravity','Nuclear fusion'], answer: 1, funFact: '⚛️ Einstein called this "spooky action at a distance" because he didn\'t believe it. But experiments have proven it\'s absolutely real!' },
    { q: 'How old is the universe approximately?', options: ['4.5 billion years','8 billion years','13.8 billion years','20 billion years'], answer: 2, funFact: '🌌 The universe is 13.8 billion years old but spans 93 billion light-years. Space itself expanded faster than light after the Big Bang!' },
    { q: 'What is a black hole\'s "event horizon"?', options: ['Its color','The point of no return for light','Its rotation speed','The core temperature'], answer: 1, funFact: '🕳 Time slows down near a black hole. If you watched a clock fall into one, it would appear to slow and freeze at the event horizon!' },
    { q: 'What causes the Northern Lights?', options: ['Moonlight refraction','Charged particles hitting the atmosphere','Volcanic gases','Satellite reflections'], answer: 1, funFact: '🌌 Charged particles from the Sun collide with atmospheric gases at 72,000 mph, releasing energy as stunning colored light!' },
    { q: 'What is the Dunning-Kruger effect?', options: ['Learning faster with age','Less-skilled people overestimate their ability','Memory improvement technique','Fear of failure'], answer: 1, funFact: '🧠 The Dunning-Kruger effect also works in reverse — very competent people often underestimate themselves, assuming tasks easy for them are easy for everyone!' },
    { q: 'How does GPS actually work?', options: ['Radio towers triangulate your position','Satellites measure time signals to calculate distance','Wi-Fi locates your device','Magnetic fields guide the signal'], answer: 1, funFact: '🛰 GPS satellites carry atomic clocks accurate to 20-30 nanoseconds. Without accounting for Einstein\'s relativity theory, GPS would drift by 10km per day!' },
    { q: 'What is the "Pale Blue Dot"?', options: ['A moon of Neptune','A famous photo of Earth from 6 billion km away','A type of galaxy','A star near Pluto'], answer: 1, funFact: '🌏 Carl Sagan requested NASA rotate Voyager 1 to photograph Earth in 1990. From 6 billion km away, Earth appeared as a tiny pale blue dot — 0.12 pixels wide.' },
    { q: 'What makes a virus different from bacteria?', options: ['Size only','Viruses need host cells to reproduce, bacteria do not','Bacteria are harmless','Viruses have their own metabolism'], answer: 1, funFact: '🦠 Viruses are not technically "alive" — they can\'t reproduce on their own. They\'re essentially genetic instructions wrapped in a protein shell!' },
  ],
};

const ALL_CODE = {
  easy: [
    { code: 'let x = 5 + 3;\nconsole.log(x);', answer: '8', hint: 'Basic addition', description: '5 + 3 = 8. The + operator adds numbers together and stores the result in x.' },
    { code: 'let s = "Hello";\nconsole.log(s.length);', answer: '5', hint: 'String length counts characters', description: '"Hello" has 5 characters: H,e,l,l,o. The .length property counts them.' },
    { code: 'let a = [1,2,3];\nconsole.log(a[0]);', answer: '1', hint: 'Arrays are zero-indexed', description: 'Arrays start at index 0. a[0]=1, a[1]=2, a[2]=3.' },
    { code: 'let x = true;\nconsole.log(!x);', answer: 'false', hint: '! flips a boolean', description: '! is the NOT operator. !true = false, !false = true.' },
    { code: 'console.log(2 ** 3);', answer: '8', hint: '** is the power operator', description: '2**3 means 2 to the power of 3 = 2×2×2 = 8.' },
    { code: 'console.log(10 % 3);', answer: '1', hint: '% is the remainder/modulus operator', description: '10 divided by 3 = 3 remainder 1. The % operator returns only the remainder.' },
    { code: 'let x = 7;\nconsole.log(x > 5);', answer: 'true', hint: '> checks if left is greater than right', description: '7 is greater than 5, so 7 > 5 evaluates to true.' },
    { code: 'let s = "hi";\nconsole.log(s.toUpperCase());', answer: 'HI', hint: 'toUpperCase converts to capital letters', description: '.toUpperCase() converts all characters in the string to uppercase. "hi" → "HI".' },
    { code: 'let a = [5,3,8,1];\nconsole.log(a.length);', answer: '4', hint: '.length on an array counts elements', description: 'The array has 4 elements: 5, 3, 8, 1. .length returns 4.' },
    { code: 'console.log(typeof "hello");', answer: 'string', hint: 'typeof returns the data type', description: 'typeof returns a string representing the type. "hello" is a string type.' },
    { code: 'let x = 5;\nx += 3;\nconsole.log(x);', answer: '8', hint: '+= adds and reassigns', description: 'x += 3 means x = x + 3 = 5 + 3 = 8.' },
    { code: 'console.log("5" + 5);', answer: '55', hint: 'When a string and number are +, they concatenate', description: '"5" is a string. Adding a number to a string concatenates them: "5" + 5 = "55".' },
  ],
  medium: [
    { code: 'let a = [1,2,3,4,5];\nlet b = a.filter(x => x % 2 === 0);\nconsole.log(b.length);', answer: '2', hint: 'filter keeps elements that pass the test', description: 'filter keeps even numbers only: [2,4]. That array has length 2.' },
    { code: 'let obj = {a:1,b:2,c:3};\nconsole.log(Object.keys(obj).length);', answer: '3', hint: 'Object.keys returns array of property names', description: 'Object.keys returns ["a","b","c"] — 3 keys.' },
    { code: 'let x = "hello world";\nconsole.log(x.split(" ").length);', answer: '2', hint: 'split divides string by separator', description: 'split(" ") splits at the space: ["hello","world"] = 2 elements.' },
    { code: 'let arr = [3,1,4,1,5,9];\nconsole.log(Math.max(...arr));', answer: '9', hint: 'Spread passes array as individual args', description: '...arr spreads all values as arguments. Math.max finds the largest: 9.' },
    { code: 'let s = "abcde";\nconsole.log(s.slice(1,3));', answer: 'bc', hint: 'slice(start, end) — end is not included', description: 'slice(1,3): index 1="b", index 2="c". Index 3 is excluded. Result = "bc".' },
    { code: 'let a = [1,2,3];\na.push(4);\nconsole.log(a.length);', answer: '4', hint: 'push adds element to end of array', description: 'push(4) adds 4 to the end. Array becomes [1,2,3,4] with length 4.' },
    { code: 'let x = null;\nconsole.log(typeof x);', answer: 'object', hint: 'A famous JavaScript quirk!', description: 'typeof null returns "object" — this is a well-known JavaScript bug from 1995 that was never fixed for compatibility reasons!' },
    { code: 'let a = [1,2,3];\nconsole.log(a.indexOf(2));', answer: '1', hint: 'indexOf returns position of element', description: 'indexOf(2) finds the first index where 2 appears. In [1,2,3], 2 is at index 1.' },
    { code: 'let s = "Hello World";\nconsole.log(s.includes("World"));', answer: 'true', hint: 'includes checks if substring exists', description: '.includes("World") checks if "World" exists in the string. It does, so it returns true.' },
    { code: 'let x = 5;\nlet y = x++;\nconsole.log(y);', answer: '5', hint: 'x++ returns value THEN increments', description: 'x++ (post-increment) returns the current value first (5), then increments x to 6. So y = 5.' },
    { code: 'console.log([1,2,3].map(x => x * 2));', answer: '[2,4,6]', hint: 'map transforms every element', description: 'map() applies x * 2 to each element: 1→2, 2→4, 3→6. Result is [2,4,6].' },
    { code: 'let a = [1,2,3,4,5];\nconsole.log(a.reduce((s,x) => s+x, 0));', answer: '15', hint: 'reduce accumulates a value across all elements', description: 'reduce starts at 0, adds each element: 0+1+2+3+4+5 = 15.' },
  ],
  hard: [
    { code: 'let a = [1,[2,[3,[4]]]];\nconsole.log(a.flat(Infinity).length);', answer: '4', hint: 'flat(Infinity) recursively flattens', description: 'flat(Infinity) deeply flattens all nesting: [1,2,3,4]. Length = 4.' },
    { code: 'let x = {};\nlet y = x;\ny.a = 1;\nconsole.log(x.a);', answer: '1', hint: 'Objects assigned by reference', description: 'y = x makes both point to the SAME object. y.a = 1 also sets x.a = 1.' },
    { code: 'console.log(0.1 + 0.2 === 0.3);', answer: 'false', hint: 'Floating point precision issue', description: '0.1 + 0.2 = 0.30000000000000004 in binary. Not strictly equal to 0.3.' },
    { code: 'let a = [1,2,3];\nlet [,b] = a;\nconsole.log(b);', answer: '2', hint: 'Comma in destructuring skips element', description: '[,b] skips index 0 (1) and assigns index 1 (2) to b. So b = 2.' },
    { code: 'const add = x => y => x + y;\nconsole.log(add(3)(4));', answer: '7', hint: 'Curried function — function returning function', description: 'add(3) returns y => 3 + y. Calling that with (4) gives 3 + 4 = 7. This is currying.' },
    { code: 'console.log(1 + "2" + 3);', answer: '123', hint: 'Type coercion changes everything', description: '1 + "2" = "12" (number+string = string). Then "12" + 3 = "123". Left to right.' },
    { code: 'let x = [1,2,3];\nlet y = [...x];\ny.push(4);\nconsole.log(x.length);', answer: '3', hint: 'Spread creates a shallow copy', description: '[...x] creates a new array (shallow copy). Pushing to y does not affect x. x still has 3 elements.' },
    { code: 'console.log(!!null);', answer: 'false', hint: '!! converts to boolean', description: '!null = true (null is falsy). !!null = !true = false.' },
    { code: 'let p = new Promise(r => r(42));\np.then(v => console.log(v));', answer: '42', hint: 'Promise resolves with value 42', description: 'The promise immediately resolves with 42. .then receives the resolved value and logs it.' },
    { code: 'function* gen() {\n  yield 1; yield 2;\n}\nconst g = gen();\nconsole.log(g.next().value);', answer: '1', hint: 'Generator yields values one at a time', description: 'Generators pause at each yield. First .next() returns {value:1, done:false}. .value = 1.' },
    { code: 'const obj = {a:1};\nObject.freeze(obj);\nobj.a = 99;\nconsole.log(obj.a);', answer: '1', hint: 'Object.freeze prevents mutations', description: 'Object.freeze makes the object immutable. obj.a = 99 silently fails. obj.a remains 1.' },
    { code: 'console.log(typeof NaN);', answer: 'number', hint: 'Another famous JS quirk', description: 'NaN stands for "Not a Number" but typeof NaN = "number". This is a well-known JavaScript inconsistency!' },
  ],
};

// Shuffle array helper
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Pick N random questions from pool (ensures different each play)
const pickRandom = (pool, n = 8) => shuffle(pool).slice(0, n);

// ─── DIFFICULTY CONFIG ────────────────────────────────────────────────────────
const DIFFICULTY_CONFIG = {
  easy:   { label: 'Easy',   color: '#06d6a0', bg: 'rgba(6,214,160,0.12)',   border: 'rgba(6,214,160,0.3)',   time: 20, emoji: '🟢' },
  medium: { label: 'Medium', color: '#ffd166', bg: 'rgba(255,209,102,0.12)', border: 'rgba(255,209,102,0.3)', time: 15, emoji: '🟡' },
  hard:   { label: 'Hard',   color: '#ff6b6b', bg: 'rgba(255,107,107,0.12)', border: 'rgba(255,107,107,0.3)', time: 10, emoji: '🔴' },
};

// ─── DIFFICULTY SELECTOR ──────────────────────────────────────────────────────
function DifficultySelector({ game, onSelect, onBack }) {
  return (
    <div className="difficulty-screen animate-in">
      <button className="back-btn" onClick={onBack}>← Back to Games</button>
      <div className="diff-header">
        <div className="diff-game-icon">{game.emoji}</div>
        <h2>{game.title}</h2>
        <p>{game.desc}</p>
      </div>
      <div className="diff-grid">
        {Object.entries(DIFFICULTY_CONFIG).map(([key, cfg]) => (
          <div key={key} className="diff-card"
            style={{ '--d-color': cfg.color, '--d-bg': cfg.bg, '--d-border': cfg.border }}
            onClick={() => onSelect(key)}>
            <div className="diff-emoji">{cfg.emoji}</div>
            <div className="diff-label">{cfg.label}</div>
            <div className="diff-details">
              <span>{game.id === 'chill' ? '😌 No timer, no stress' : `⏱ ${cfg.time}s per question`}</span>
              <span>📋 8 random questions</span>
            </div>
            <div className="diff-play">Play {cfg.label} →</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── GAME 1: TECH QUIZ ────────────────────────────────────────────────────────
function QuizGame({ difficulty, onBack }) {
  const cfg = DIFFICULTY_CONFIG[difficulty];
  // Randomize questions on every mount/play
  const [questions] = useState(() => pickRandom(ALL_QUESTIONS[difficulty]));
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [done, setDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(cfg.time);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const timerRef = useRef(null);
  const q = questions[qIdx];

  const next = useCallback((correct) => {
    clearInterval(timerRef.current);
    const newStreak = correct ? streak + 1 : 0;
    setStreak(newStreak);
    setMaxStreak(s => Math.max(s, newStreak));
    if (correct) setScore(s => s + (newStreak >= 3 ? 2 : 1));
    setTimeout(() => {
      if (qIdx + 1 >= questions.length) setDone(true);
      else { setQIdx(i => i + 1); setSelected(null); setTimeLeft(cfg.time); }
    }, 900);
  }, [qIdx, streak, questions.length, cfg.time]);

  useEffect(() => {
    if (done || selected !== null) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); next(false); return cfg.time; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [qIdx, done, selected, next, cfg.time]);

  const handleSelect = (i) => {
    if (selected !== null) return;
    setSelected(i); clearInterval(timerRef.current); next(i === q.answer);
  };

  // Replay picks NEW random questions
  const reset = () => window.location.reload();

  if (done) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="game-result animate-in">
        <div className="result-trophy">{pct >= 80 ? '🏆' : pct >= 50 ? '⭐' : '💪'}</div>
        <h2>{pct >= 80 ? 'Outstanding!' : pct >= 50 ? 'Well Done!' : 'Keep Going!'}</h2>
        <div className="result-score-big">{score}<span>/{questions.length}</span></div>
        <div className="result-stats">
          <div className="result-stat"><span>{pct}%</span><label>Accuracy</label></div>
          <div className="result-stat"><span>{maxStreak}🔥</span><label>Best Streak</label></div>
          <div className="result-stat" style={{ color: cfg.color }}><span>{cfg.emoji}</span><label>{cfg.label}</label></div>
        </div>
        <p className="result-msg">{pct >= 80 ? 'You really know your stuff!' : pct >= 50 ? 'Solid performance!' : 'Try again to improve!'}</p>
        <div className="result-actions">
          <button className="btn btn-primary" onClick={onBack}>Play Again (New Questions)</button>
          <button className="btn btn-ghost" onClick={onBack}>Change Difficulty</button>
        </div>
      </div>
    );
  }

  const timerColor = timeLeft <= 3 ? '#ff6b6b' : timeLeft <= 6 ? '#ffd166' : cfg.color;
  return (
    <div className="quiz-game animate-in">
      <div className="quiz-topbar">
        <div className="quiz-diff-badge" style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color }}>{cfg.emoji} {cfg.label}</div>
        <div className="quiz-score-display">
          {streak >= 3 && <span className="streak-badge">🔥 {streak} streak!</span>}
          <span className="score-label">Score: <strong>{score}</strong></span>
        </div>
      </div>
      <div className="quiz-progress-wrap">
        <div className="quiz-progress-track">
          <div className="quiz-progress-fill" style={{ width: `${(qIdx / questions.length) * 100}%`, background: cfg.color }} />
        </div>
        <span className="quiz-counter">{qIdx + 1}/{questions.length}</span>
      </div>
      <div className="quiz-timer-bar">
        <div className="quiz-timer-fill" style={{ width: `${(timeLeft / cfg.time) * 100}%`, background: timerColor, transition: 'width 1s linear, background 0.3s ease' }} />
      </div>
      <div className="quiz-timer-label" style={{ color: timerColor }}>{timeLeft}s</div>
      <h2 className="quiz-question">{q.q}</h2>
      <div className="quiz-options">
        {q.options.map((opt, i) => {
          let cls = 'quiz-option';
          if (selected !== null) { if (i === q.answer) cls += ' correct'; else if (i === selected) cls += ' wrong'; }
          return (
            <button key={i} className={cls} onClick={() => handleSelect(i)}>
              <span className="option-letter">{['A','B','C','D'][i]}</span>{opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── GAME 2: CHILL TRIVIA ─────────────────────────────────────────────────────
function ChillTrivia({ difficulty, onBack }) {
  const cfg = DIFFICULTY_CONFIG[difficulty];
  const [facts] = useState(() => pickRandom(ALL_CHILL[difficulty]));
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [showFact, setShowFact] = useState(false);
  const q = facts[qIdx];

  const handleSelect = (i) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.answer) setScore(s => s + 1);
    setShowFact(true);
  };

  const next = () => {
    if (qIdx + 1 >= facts.length) setDone(true);
    else { setQIdx(i => i + 1); setSelected(null); setShowFact(false); }
  };

  if (done) {
    const pct = Math.round((score / facts.length) * 100);
    return (
      <div className="game-result animate-in">
        <div className="result-trophy">{pct >= 80 ? '🌟' : pct >= 50 ? '😊' : '🌱'}</div>
        <h2>{pct >= 80 ? 'Wonderful!' : pct >= 50 ? 'Nice Job!' : 'You learned something new!'}</h2>
        <div className="result-score-big">{score}<span>/{facts.length}</span></div>
        <div className="result-stats">
          <div className="result-stat"><span>{pct}%</span><label>Correct</label></div>
          <div className="result-stat"><span>😌</span><label>Chill</label></div>
          <div className="result-stat" style={{ color: cfg.color }}><span>{cfg.emoji}</span><label>{cfg.label}</label></div>
        </div>
        <p className="result-msg">No rush, no stress — just curiosity! 🌿</p>
        <div className="result-actions">
          <button className="btn btn-primary" onClick={onBack}>Play Again (New Facts)</button>
          <button className="btn btn-ghost" onClick={onBack}>Change Difficulty</button>
        </div>
      </div>
    );
  }

  return (
    <div className="chill-game animate-in">
      <div className="chill-header">
        <div className="quiz-diff-badge" style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color }}>{cfg.emoji} {cfg.label}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="chill-no-timer">😌 No timer</span>
          <span className="score-label">Score: <strong>{score}</strong></span>
        </div>
      </div>
      <div className="quiz-progress-wrap">
        <div className="quiz-progress-track">
          <div className="quiz-progress-fill" style={{ width: `${(qIdx / facts.length) * 100}%`, background: cfg.color }} />
        </div>
        <span className="quiz-counter">{qIdx + 1}/{facts.length}</span>
      </div>
      <div className="chill-question-wrap">
        <h2 className="quiz-question">{q.q}</h2>
        <p className="chill-invite">Take your time, no pressure ✨</p>
      </div>
      <div className="quiz-options">
        {q.options.map((opt, i) => {
          let cls = 'quiz-option';
          if (selected !== null) { if (i === q.answer) cls += ' correct'; else if (i === selected) cls += ' wrong'; }
          return (
            <button key={i} className={cls} onClick={() => handleSelect(i)}>
              <span className="option-letter">{['A','B','C','D'][i]}</span>{opt}
            </button>
          );
        })}
      </div>
      {showFact && (
        <div className="fun-fact-card animate-in">
          <div className="fun-fact-label">Did you know?</div>
          <p className="fun-fact-text">{q.funFact}</p>
          <button className="btn btn-primary" onClick={next} style={{ alignSelf: 'flex-end', marginTop: 8 }}>
            {qIdx + 1 >= facts.length ? 'See Results 🎉' : 'Next →'}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── GAME 3: CODE OUTPUT ──────────────────────────────────────────────────────
function CodeGame({ difficulty, onBack }) {
  const cfg = DIFFICULTY_CONFIG[difficulty];
  const [challenges] = useState(() => pickRandom(ALL_CODE[difficulty], 5));
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState(false);
  const ch = challenges[idx];

  const check = () => {
    const correct = input.trim().toLowerCase() === ch.answer.toLowerCase();
    setResult(correct ? 'correct' : 'wrong');
    if (correct) setScore(s => s + 1);
  };

  const next = () => {
    if (idx + 1 >= challenges.length) setDone(true);
    else { setIdx(i => i + 1); setInput(''); setResult(null); setShowHint(false); }
  };

  if (done) {
    const pct = Math.round((score / challenges.length) * 100);
    return (
      <div className="game-result animate-in">
        <div className="result-trophy">{pct >= 80 ? '🧠' : pct >= 50 ? '👍' : '📚'}</div>
        <h2>{pct >= 80 ? 'Code Master!' : pct >= 50 ? 'Getting There!' : 'Keep Practicing!'}</h2>
        <div className="result-score-big">{score}<span>/{challenges.length}</span></div>
        <div className="result-stats">
          <div className="result-stat"><span>{pct}%</span><label>Correct</label></div>
          <div className="result-stat" style={{ color: cfg.color }}><span>{cfg.emoji}</span><label>{cfg.label}</label></div>
        </div>
        <div className="result-actions">
          <button className="btn btn-primary" onClick={onBack}>Try Again (New Code)</button>
          <button className="btn btn-ghost" onClick={onBack}>Change Difficulty</button>
        </div>
      </div>
    );
  }

  return (
    <div className="code-game animate-in">
      <div className="quiz-topbar">
        <div className="quiz-diff-badge" style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color }}>{cfg.emoji} {cfg.label}</div>
        <span className="score-label">{idx + 1}/{challenges.length} · Score: <strong>{score}</strong></span>
      </div>
      <p className="code-question">What does this code output?</p>
      <pre className="code-block">{ch.code}</pre>
      {showHint && <div className="code-hint">💡 {ch.hint}</div>}
      {result === null && (
        <>
          <input className="form-input code-answer-input" placeholder="Type the exact output…"
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && input.trim() && check()} autoFocus />
          <div className="code-actions">
            <button className="btn btn-ghost btn-sm" onClick={() => setShowHint(true)} disabled={showHint}>💡 Hint</button>
            <button className="btn btn-primary" onClick={check} disabled={!input.trim()}>Check Answer</button>
          </div>
        </>
      )}
      {result === 'correct' && (
        <div className="code-result-box correct">
          <div className="code-result-icon">✅</div>
          <div className="code-result-body">
            <div className="code-result-text">Correct! The answer is <code>{ch.answer}</code></div>
            <div className="code-result-desc">{ch.description}</div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={next} style={{ marginLeft:'auto', alignSelf:'flex-start' }}>
            {idx + 1 >= challenges.length ? 'Finish 🎉' : 'Next →'}
          </button>
        </div>
      )}
      {result === 'wrong' && (
        <div className="code-result-box wrong">
          <div className="code-result-icon">❌</div>
          <div className="code-result-body">
            <div className="code-result-text">Your answer: <code className="wrong-answer">{input}</code></div>
            <div className="code-result-correct-answer">✅ Correct answer: <code className="correct-answer">{ch.answer}</code></div>
            <div className="code-result-desc">{ch.description}</div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={next} style={{ marginLeft:'auto', alignSelf:'flex-start' }}>
            {idx + 1 >= challenges.length ? 'Finish' : 'Next →'}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
const GAME_LIST = [
  { id: 'quiz',  emoji: '🧩', title: 'Tech Quiz',    desc: 'Multiple-choice questions on dev, design, ML and DevOps. Beat the timer!', tag: 'Knowledge', tagColor: '#7c6ffe' },
  { id: 'chill', emoji: '🌿', title: 'Chill Trivia', desc: 'Fun facts about science, nature & the world. No timer, just curiosity.',   tag: 'Relaxing',  tagColor: '#06d6a0' },
  { id: 'code',  emoji: '💻', title: 'Code Output',  desc: 'Read code snippets and predict the output. Wrong answers show full explanations.', tag: 'Coding', tagColor: '#ffd166' },
];

export default function Games() {
  const [activeGame, setActiveGame] = useState(null);
  const [difficulty, setDifficulty] = useState(null);
  const game = GAME_LIST.find(g => g.id === activeGame);

  const handleBack = () => { if (difficulty) setDifficulty(null); else setActiveGame(null); };

  if (activeGame && difficulty) {
    return (
      <div className="games-page">
        <div className="game-container">
          <button className="back-btn" onClick={handleBack}>← Back</button>
          {activeGame === 'quiz'  && <QuizGame    difficulty={difficulty} onBack={() => setDifficulty(null)} />}
          {activeGame === 'chill' && <ChillTrivia difficulty={difficulty} onBack={() => setDifficulty(null)} />}
          {activeGame === 'code'  && <CodeGame    difficulty={difficulty} onBack={() => setDifficulty(null)} />}
        </div>
      </div>
    );
  }

  if (activeGame && !difficulty) {
    return (
      <div className="games-page">
        <div className="game-container">
          <DifficultySelector game={game} onSelect={setDifficulty} onBack={() => setActiveGame(null)} />
        </div>
      </div>
    );
  }

  return (
    <div className="games-page">
      <div className="games-inner">
        <div className="games-header animate-in">
          <div className="games-header-icon">🎮</div>
          <div>
            <h1>SwapIQ Games</h1>
            <p>Every play gives you different questions — choose a game and pick your difficulty</p>
          </div>
        </div>
        <div className="games-grid">
          {GAME_LIST.map((game, i) => (
            <div key={game.id} className="game-card animate-in" style={{ animationDelay: `${i * 0.1}s` }}
              onClick={() => setActiveGame(game.id)}>
              <div className="game-card-top">
                <div className="game-emoji-big">{game.emoji}</div>
                <span className="game-tag" style={{ background: game.tagColor+'22', color: game.tagColor, border: `1px solid ${game.tagColor}44` }}>{game.tag}</span>
              </div>
              <h3 className="game-title">{game.title}</h3>
              <p className="game-desc">{game.desc}</p>
              <div className="game-diff-row">
                {Object.entries(DIFFICULTY_CONFIG).map(([k,c]) => (
                  <span key={k} className="game-diff-pill" style={{ color:c.color, background:c.bg, border:`1px solid ${c.border}` }}>{c.emoji} {c.label}</span>
                ))}
              </div>
              <div className="game-play-row">
                Choose Difficulty <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              </div>
            </div>
          ))}
        </div>
        <div className="games-tip animate-in animate-in-delay-3">
          <span>🎲</span>
          <p><strong>Questions are randomized every play</strong> from a large pool — you'll rarely see the same ones twice! · <strong>Chill Trivia</strong> has no timer · <strong>Code Output</strong> shows full explanations on wrong answers</p>
        </div>
      </div>
    </div>
  );
}