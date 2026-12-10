export const contractGames=[
  {
    "id": "original-0",
    "title": "Pac-Man",
    "developer": "Namco",
    "rating": 88,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-1",
    "title": "Missile Command",
    "developer": "Atari",
    "rating": 65,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-2",
    "title": "Berzerk",
    "developer": "Stern Electronics",
    "rating": 57,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-3",
    "title": "Battlezone",
    "developer": "Atari",
    "rating": 69,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-4",
    "title": "Defender",
    "developer": "Williams Electronics",
    "rating": 54,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-5",
    "title": "Centipede",
    "developer": "Atari",
    "rating": 48,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-6",
    "title": "Galaga",
    "developer": "Namco",
    "rating": 46,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-7",
    "title": "Donkey Kong",
    "developer": "Nintendo",
    "rating": 70,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-8",
    "title": "Frogger",
    "developer": "Konami",
    "rating": 58,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-9",
    "title": "Ms. Pac-Man",
    "developer": "Midway",
    "rating": 78,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-10",
    "title": "Dig Dug",
    "developer": "Namco",
    "rating": 47,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-11",
    "title": "Pitfall!",
    "developer": "Activision",
    "rating": 43,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-12",
    "title": "Robotron: 2084",
    "developer": "Williams Electronics",
    "rating": 45,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-13",
    "title": "Joust",
    "developer": "Williams Electronics",
    "rating": 44,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-14",
    "title": "Donkey Kong Jr.",
    "developer": "Nintendo",
    "rating": 57,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-15",
    "title": "Q*bert",
    "developer": "Gottlieb",
    "rating": 55,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-16",
    "title": "Flight Simulator 1.0",
    "developer": "SubLOGIC",
    "rating": 60,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-17",
    "title": "Spy Hunter",
    "developer": "Midway",
    "rating": 57,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-18",
    "title": "Star Wars Arcade",
    "developer": "Atari",
    "rating": 69,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-19",
    "title": "Dragon's Lair",
    "developer": "Cinematronics",
    "rating": 52,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-20",
    "title": "Mario Bros.",
    "developer": "Nintendo",
    "rating": 88,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-21",
    "title": "Duck Hunt",
    "developer": "Nintendo",
    "rating": 47,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-22",
    "title": "Flight Simulator 2.0",
    "developer": "SubLOGIC",
    "rating": 68,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-23",
    "title": "Tetris",
    "developer": "Capcom",
    "rating": 92,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-24",
    "title": "Gauntlet",
    "developer": "Atari",
    "rating": 44,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-25",
    "title": "Gradius",
    "developer": "Konami",
    "rating": 43,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-26",
    "title": "Paperboy",
    "developer": "Atari",
    "rating": 57,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-27",
    "title": "Ghosts'n Goblins",
    "developer": "Sega",
    "rating": 55,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-28",
    "title": "Super Mario Bros.",
    "developer": "Nintendo",
    "rating": 89,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-29",
    "title": "Commando",
    "developer": "Capcom",
    "rating": 81,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-30",
    "title": "The Legend of Zelda",
    "developer": "Nintendo",
    "rating": 87,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-31",
    "title": "Bubble Bobble",
    "developer": "Taito",
    "rating": 44,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-32",
    "title": "Metroid",
    "developer": "Nintendo",
    "rating": 58,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-33",
    "title": "Out Run",
    "developer": "Sega",
    "rating": 39,
    "platform": "BIG CONSOLE"
  },
  {
    "id": "original-34",
    "title": "Castlevania",
    "developer": "Konami",
    "rating": 69,
    "platform": "BIG CONSOLE"
  }
];
export const contractFee=game=>Math.round(12000+game.rating*850);
export const contractRoyalty=game=>Math.max(5,Math.round(6+(game.rating-40)*.08));