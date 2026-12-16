// Blood Bowl 2025 (Third Season): inducements og Star Players til kampkladden (#kampkladde). Beløb i tusinder.
// Kilde: bloodbowlbase.ru/bb2025 (core_rules/inducements, core_rules/league_play, starplayers) og GW's FAQ/Designer's Commentary nov. 2026
// (Prayers to Nuffle koster 25k efter FAQ'en; bogen siger 10k). Hentet 16. dec. 2026. Star Players er ikke krydstjekket mod GW's egen PDF.
// "hold" = holdtyper (race i holdarket), der må købe. "rabat" = anden pris/max for de holdtyper.
// Udeladt: Mercenary Players (holdets normale pris + 30k) og de valgfri inducements fra Spike! Journal 19-20 (kun hvis kommissæren vil).
window.REGLER2025 = {
  budgetTekst: "Favoritten (højeste holdværdi) køber først og kan kun bruge af sin treasury. Underdoggen får forskellen som petty cash plus det, favoritten brugte, og må lægge op til 50k til fra sin egen treasury. Petty cash, der ikke bliver brugt, er tabt. Ved samme holdværdi må ingen bruge treasury. Højst 2 Star Players pr. hold.",
  inducements: [
 {
  "navn": "Prayers to Nuffle",
  "pris": 25,
  "max": 3
 },
 {
  "navn": "Part-time Assistant Coaches",
  "pris": 20,
  "max": 5
 },
 {
  "navn": "Temp Agency Cheerleaders",
  "pris": 5,
  "max": 5
 },
 {
  "navn": "Team Mascot",
  "pris": 25,
  "max": 1
 },
 {
  "navn": "Weather Mage",
  "pris": 25,
  "max": 1
 },
 {
  "navn": "Blitzer's Best Kegs",
  "pris": 50,
  "max": 2
 },
 {
  "navn": "Bribes",
  "pris": 100,
  "max": 3,
  "rabat": [
   {
    "hold": [
     "Black Orc",
     "Dwarf",
     "Goblin",
     "Night Goblin",
     "Snotling",
     "Underworld Denizens"
    ],
    "pris": 50,
    "max": 6
   }
  ]
 },
 {
  "navn": "Extra Team Training",
  "pris": 100,
  "max": 8
 },
 {
  "navn": "Mortuary Assistant",
  "pris": 100,
  "max": 1,
  "hold": [
   "Necromantic Horror",
   "Shambling Undead",
   "Tomb Kings",
   "Vampire"
  ]
 },
 {
  "navn": "Plague Doctor",
  "pris": 100,
  "max": 1,
  "hold": [
   "Nurgle"
  ]
 },
 {
  "navn": "Riotous Rookies",
  "pris": 150,
  "max": 1,
  "hold": [
   "Ogre",
   "Snotling"
  ]
 },
 {
  "navn": "Wandering Apothecary",
  "pris": 100,
  "max": 2,
  "note": "Kun hold, der må have en apoteker"
 },
 {
  "navn": "Halfling Master Chef",
  "pris": 300,
  "max": 1,
  "rabat": [
   {
    "hold": [
     "Halfling"
    ],
    "pris": 100
   }
  ]
 },
 {
  "navn": "Biased Referee: Dodgy League Rep",
  "pris": 120,
  "max": 1,
  "rabat": [
   {
    "hold": [
     "Black Orc",
     "Dwarf",
     "Goblin",
     "Night Goblin",
     "Snotling",
     "Underworld Denizens"
    ],
    "pris": 80
   }
  ]
 },
 {
  "navn": "Infamous Coaching Staff: Josef Bugman",
  "pris": 100,
  "max": 1
 },
 {
  "navn": "Wizard: Sports-Wizard",
  "pris": 150,
  "max": 1
 }
],
  stjerner: [{"navn": "Akhorne The Squirrel", "pris": 80, "hold": ["Amazon", "Black Orc", "Bretonnian", "Chaos Chosen", "Chaos Dwarf", "Chaos Renegades", "Dark Elf", "Dwarf", "Elven Union", "Gnome", "Goblin", "Halfling", "High Elf", "Human", "Imperial Nobility", "Khorne", "Lizardmen", "Necromantic Horror", "Night Goblin", "Norse", "Nurgle", "Ogre", "Old World Alliance", "Orc", "Shambling Undead", "Skaven", "Snotling", "Tomb Kings", "Underworld Denizens", "Vampire", "Wood Elf"], "stats": "7 1 2+ - 6+", "skills": "Claws, Dauntless, Dodge, Frenzy, Jump Up, Loner (4+), No Ball, Sidestep, Stunty, Titchy", "note": "Blind Rage"}, {"navn": "Anqi Panqi", "pris": 190, "hold": ["Amazon", "Lizardmen"], "stats": "7 4 5+ 6+ 10+", "skills": "Block, Grab, Loner (4+), Stand Firm, Unsteady", "note": "Savage Blow"}, {"navn": "Barik Farblast", "pris": 80, "hold": ["Bretonnian", "Dwarf", "Human", "Imperial Nobility", "Norse", "Ogre", "Old World Alliance"], "stats": "6 3 4+ 3+ 9+", "skills": "Cannoneer, Hail Mary Pass, Loner (4+), Pass, Secret Weapon, Sure Hands, Thick Skull", "note": "Blast It!"}, {"navn": "Bilerot Vomitflesh", "pris": 180, "hold": ["Chaos Chosen", "Chaos Renegades", "Nurgle"], "stats": "4 5 4+ 6+ 10+", "skills": "Dirty Player, Disturbing Presence, Foul Appearance, Lone Fouler, Loner (4+), Regeneration, Unsteady", "note": "Putrid Regurgitation"}, {"navn": "Boa Kon'ssstriktr", "pris": 180, "hold": ["Amazon", "Lizardmen"], "stats": "6 3 3+ 4+ 9+", "skills": "Dodge, Fend, Hypnotic Gaze, Loner (4+), Prehensile Tail, Safe Pair of Hands, Sidestep", "note": "Look Into My Eyes"}, {"navn": "Bomber Dribblesnot", "pris": 80, "hold": ["Black Orc", "Chaos Dwarf", "Goblin", "Night Goblin", "Ogre", "Orc", "Skaven", "Snotling", "Underworld Denizens"], "stats": "6 2 3+ 3+ 8+", "skills": "Accurate, Bombardier, Dodge, Loner (4+), Right Stuff, Secret Weapon, Stunty", "note": "Kaboom!"}, {"navn": "Captain Karina von Riesz", "pris": 230, "hold": ["Necromantic Horror", "Tomb Kings", "Shambling Undead", "Vampire"], "stats": "7 4 2+ 3+ 9+", "skills": "Bloodlust (2+), Dodge, Hypnotic Gaze, Jump Up, Loner (4+), Regeneration", "note": "Tasty Morsel"}, {"navn": "Cindy Piewhistle", "pris": 100, "hold": ["Bretonnian", "Gnome", "Halfling", "Human", "Imperial Nobility", "Norse", "Old World Alliance"], "stats": "5 2 3+ 3+ 7+", "skills": "Accurate, Bombardier, Dodge, Loner (4+), Secret Weapon, Stunty", "note": "All You Can Eat"}, {"navn": "Count Luthor von Drakenborg", "pris": 300, "hold": ["Necromantic Horror", "Tomb Kings", "Shambling Undead", "Vampire"], "stats": "6 5 2+ 3+ 10+", "skills": "Block, Hypnotic Gaze, Loner (4+), Regeneration, Sidestep", "note": "Star of the Show"}, {"navn": "Da Red Gobbo's Squigmobile", "pris": 200, "hold": ["Amazon", "Black Orc", "Bretonnian", "Chaos Chosen", "Chaos Dwarf", "Chaos Renegades", "Dark Elf", "Elven Union", "Gnome", "Goblin", "Halfling", "High Elf", "Human", "Imperial Nobility", "Khorne", "Lizardmen", "Necromantic Horror", "Night Goblin", "Norse", "Nurgle", "Ogre", "Old World Alliance", "Orc", "Shambling Undead", "Skaven", "Snotling", "Tomb Kings", "Underworld Denizens", "Vampire", "Wood Elf"], "stats": "5 6 5+ - 10+", "skills": "Bombardier, Break Tackle, Dirty Player, Hail Mary Pass, Hatred (Dwarf), Juggernaut, Loner (4+), Mighty Blow, No Ball, Secret Weapon, Stand Firm", "note": "Have a Present, Ya Git"}, {"navn": "Deeproot Strongbranch", "pris": 280, "hold": ["Gnome", "Halfling", "Wood Elf"], "stats": "2 7 5+ 4+ 11+", "skills": "Block, Bullseye, Loner (4+), Mighty Blow, Stand Firm, Strong Arm, Thick Skull, Throw Team-mate, Timmm-ber!", "note": "Reliable"}, {"navn": "Dribl and Drull", "pris": 230, "hold": ["Amazon", "Lizardmen"], "stats": "", "skills": "Dribl: 8 2 3+ 4+ 8+, Dirty Player, Dodge, Loner (4+), Quick Foul, Sidestep, Sneaky Git, Stunty; Drull: 8 2 3+ 4+ 8+, Dodge, Loner (4+), Sidestep, Stab, Stunty", "note": "Et par: tæller som ét valg, men fylder to pladser"}, {"navn": "Eldril Sidewinder", "pris": 220, "hold": ["Dark Elf", "Elven Union", "High Elf", "Wood Elf"], "stats": "8 3 2+ 3+ 8+", "skills": "Catch, Dodge, Hypnotic Gaze, Loner (4+), Nerves of Steel, On the Ball", "note": "Mesmerising Dance"}, {"navn": "Estelle la Veneaux", "pris": 190, "hold": ["Amazon", "Lizardmen"], "stats": "6 3 3+ 4+ 8+", "skills": "Disturbing Presence, Dodge, Guard, Loner (4+), Sidestep", "note": "Baleful Hex"}, {"navn": "Fungus the Loon", "pris": 80, "hold": ["Black Orc", "Chaos Dwarf", "Goblin", "Night Goblin", "Ogre", "Orc", "Skaven", "Snotling", "Underworld Denizens"], "stats": "4 7 3+ - 8+", "skills": "Ball & Chain, Loner (4+), Mighty Blow, No Ball, Secret Weapon, Stunty", "note": "Whirling Dervish"}, {"navn": "Glart Smashrip", "pris": 175, "hold": ["Goblin", "Night Goblin", "Skaven", "Snotling", "Underworld Denizens"], "stats": "5 4 4+ 6+ 9+", "skills": "Block, Claws, Grab, Juggernaut, Loner (4+), Stand Firm", "note": "Frenzied Rush"}, {"navn": "Gloriel Summerbloom", "pris": 150, "hold": ["Dark Elf", "Elven Union", "High Elf", "Wood Elf"], "stats": "7 2 2+ 2+ 8+", "skills": "Accurate, Dodge, Loner (3+), Pass, Sidestep, Sure Hands", "note": "Shot to Nothing"}, {"navn": "Glotl Stop", "pris": 260, "hold": ["Amazon", "Lizardmen"], "stats": "6 6 5+ 6+ 10+", "skills": "Animal Savagery, Frenzy, Loner (4+), Mighty Blow, Prehensile Tail, Stand Firm, Thick Skull", "note": "Primal Savagery"}, {"navn": "Grak and Crumbleberry", "pris": 250, "hold": ["Amazon", "Black Orc", "Bretonnian", "Chaos Chosen", "Chaos Dwarf", "Chaos Renegades", "Dark Elf", "Dwarf", "Elven Union", "Gnome", "Goblin", "Halfling", "High Elf", "Human", "Imperial Nobility", "Khorne", "Lizardmen", "Necromantic Horror", "Night Goblin", "Norse", "Nurgle", "Ogre", "Old World Alliance", "Orc", "Skaven", "Snotling", "Tomb Kings", "Shambling Undead", "Underworld Denizens", "Vampire", "Wood Elf"], "stats": "", "skills": "Grak: 5 5 4+ 4+ 10+, Bone Head, Kick Team-mate, Loner (4+), Mighty Blow, Thick Skull; Crumbleberry: 5 2 3+ 5+ 7+, Dodge, Lethal Flight, Loner (4+), Right Stuff, Stunty, Sure Hands", "note": "Et par: tæller som ét valg, men fylder to pladser"}, {"navn": "Grashnak Blackhoof", "pris": 240, "hold": ["Chaos Chosen", "Chaos Dwarf", "Chaos Renegades", "Khorne", "Norse", "Nurgle"], "stats": "6 6 4+ 6+ 9+", "skills": "Frenzy, Horns, Loner (4+), Mighty Blow, Thick Skull, Unchannelled Fury", "note": "Gored by the Bull"}, {"navn": "Gretchen Wächter", "pris": 180, "hold": ["Necromantic Horror", "Tomb Kings", "Shambling Undead", "Vampire"], "stats": "7 3 2+ - 9+", "skills": "Disturbing Presence, Dodge, Foul Appearance, Jump Up, Loner (4+), No Ball, Regeneration, Shadowing, Sidestep", "note": "Incorporeal"}, {"navn": "Griff Oberwald", "pris": 300, "hold": ["Bretonnian", "Human", "Imperial Nobility", "Norse", "Old World Alliance"], "stats": "7 4 2+ 3+ 9+", "skills": "Block, Dodge, Fend, Loner (3+), Sprint, Sure Feet"}, {"navn": "Grim Ironjaw", "pris": 190, "hold": ["Dwarf", "Ogre"], "stats": "5 4 3+ 6+ 9+", "skills": "Block, Dauntless, Frenzy, Hatred (Big Guy), Loner (4+), Multiple Block, Thick Skull", "note": "Slayer"}, {"navn": "Grombrindal", "pris": 170, "hold": ["Bretonnian", "Dwarf", "Gnome", "Halfling", "Human", "Imperial Nobility", "Norse", "Ogre", "Old World Alliance"], "stats": "5 3 3+ 4+ 10+", "skills": "Block, Break Tackle, Dauntless, Loner (4+), Mighty Blow, Stand Firm, Sure Feet, Thick Skull", "note": "Wisdom of the White Dwarf"}, {"navn": "Guffle Pusmaw", "pris": 150, "hold": ["Chaos Chosen", "Chaos Renegades", "Nurgle"], "stats": "5 4 4+ 6+ 10+", "skills": "Foul Appearance, Loner (4+), Monstrous Mouth, Nerves of Steel, On the Ball, Plague Ridden", "note": "Quick Bite"}, {"navn": "H'thark the Unstoppable", "pris": 300, "hold": ["Black Orc", "Chaos Chosen", "Chaos Dwarf", "Goblin", "Ogre", "Orc"], "stats": "6 6 4+ 6+ 10+", "skills": "Block, Break Tackle, Defensive, Juggernaut, Loner (4+), Sprint, Sure Feet, Thick Skull, Unsteady"}, {"navn": "Hakflem Skuttlespike", "pris": 200, "hold": ["Goblin", "Night Goblin", "Skaven", "Snotling", "Underworld Denizens"], "stats": "8 3 2+ 3+ 8+", "skills": "Dodge, Extra Arms, Loner (4+), Prehensile Tail, Two Heads"}, {"navn": "Helmut Wulf", "pris": 140, "hold": ["Bretonnian", "Human", "Imperial Nobility", "Norse", "Old World Alliance"], "stats": "6 3 3+ - 9+", "skills": "Chainsaw, Loner (4+), No Ball, Pro, Secret Weapon, Stand Firm", "note": "Old Pro"}, {"navn": "Ivan 'the Animal' Deathshroud", "pris": 210, "hold": ["Necromantic Horror", "Tomb Kings", "Shambling Undead", "Vampire"], "stats": "6 4 4+ 5+ 9+", "skills": "Block, Disturbing Presence, Hatred (Dwarf), Juggernaut, Loner (4+), Regeneration, Strip Ball, Tackle"}, {"navn": "Ivar Eriksson", "pris": 215, "hold": ["Bretonnian", "Human", "Imperial Nobility", "Norse", "Old World Alliance"], "stats": "6 4 3+ 4+ 9+", "skills": "Block, Guard, Loner (4+), Tackle", "note": "Raiding Party"}, {"navn": "Jeremiah Kool", "pris": 300, "hold": ["Dark Elf", "Elven Union", "High Elf", "Wood Elf"], "stats": "8 3 1+ 2+ 9+", "skills": "Block, Dodge, Diving Catch, Dump-off, Loner (4+), Nerves of Steel, On the Ball, Pass, Sidestep", "note": "The Flashing Blade"}, {"navn": "Jordell Freshbreeze", "pris": 280, "hold": ["Dark Elf", "Elven Union", "Gnome", "Halfling", "High Elf", "Wood Elf"], "stats": "8 3 1+ 3+ 8+", "skills": "Block, Diving Catch, Dodge, Leap, Loner (4+), Sidestep, Steady Footing", "note": "Swift as the Breeze"}, {"navn": "Josef Bugman", "pris": 180, "hold": ["Bretonnian", "Dwarf", "Human", "Imperial Nobility", "Norse", "Ogre", "Old World Alliance"], "stats": "5 3 3+ 4+ 9+", "skills": "Block, Drunkard, Fend, Loner (3+), Tackle, Taunt, Thick Skull", "note": "Dwarfen Grit"}, {"navn": "Karla von Kill", "pris": 210, "hold": ["Amazon", "Bretonnian", "Human", "Imperial Nobility", "Lizardmen", "Norse", "Old World Alliance"], "stats": "6 4 3+ 3+ 9+", "skills": "Block, Dauntless, Dodge, Jump Up, Loner (4+)", "note": "Indomitable"}, {"navn": "Kiroth Krakeneye", "pris": 160, "hold": ["Dark Elf", "Elven Union", "High Elf", "Wood Elf"], "stats": "7 3 2+ 3+ 8+", "skills": "Disturbing Presence, Foul Appearance, Loner (4+), On the Ball, Tackle, Tentacles", "note": "Black Ink"}, {"navn": "Kreek Rustgouger", "pris": 180, "hold": ["Goblin", "Night Goblin", "Skaven", "Snotling", "Underworld Denizens"], "stats": "4 7 4+ - 10+", "skills": "Ball & Chain, Loner (4+), Mighty Blow, No Ball, Prehensile Tail, Secret Weapon", "note": "I'll Be Back!"}, {"navn": "Lord Borak the Despoiler", "pris": 270, "hold": ["Chaos Chosen", "Chaos Dwarf", "Chaos Renegades", "Khorne", "Norse", "Nurgle"], "stats": "5 5 3+ 5+ 10+", "skills": "Block, Dirty Player, Leader, Loner (3+), Mighty Blow, Put the Boot In, Sneaky Git", "note": "Lord of Chaos"}, {"navn": "Maple Highgrove", "pris": 210, "hold": ["Gnome", "Halfling", "Wood Elf"], "stats": "3 5 5+ 5+ 11+", "skills": "Brawler, Grab, Loner (4+), Mighty Blow, Stand Firm, Tentacles, Thick Skull", "note": "Vicious Vines"}, {"navn": "Max Spleenripper", "pris": 130, "hold": ["Chaos Chosen", "Chaos Renegades", "Khorne", "Norse"], "stats": "5 4 4+ - 9+", "skills": "Chainsaw, Loner (4+), No Ball, Secret Weapon", "note": "Maximum Carnage"}, {"navn": "Morg 'n' Thorg", "pris": 340, "hold": ["Amazon", "Black Orc", "Bretonnian", "Chaos Chosen", "Chaos Dwarf", "Chaos Renegades", "Dark Elf", "Dwarf", "Elven Union", "Gnome", "Goblin", "Halfling", "High Elf", "Human", "Imperial Nobility", "Khorne", "Lizardmen", "Night Goblin", "Norse", "Nurgle", "Ogre", "Old World Alliance", "Orc", "Skaven", "Snotling", "Underworld Denizens", "Wood Elf"], "stats": "6 6 3+ 4+ 11+", "skills": "Block, Bullseye, Hatred (Undead), Loner (4+), Mighty Blow, Thick Skull, Throw Team-mate"}, {"navn": "Nobbla Blackwart", "pris": 120, "hold": ["Black Orc", "Chaos Dwarf", "Goblin", "Night Goblin", "Ogre", "Orc", "Skaven", "Snotling", "Underworld Denizens"], "stats": "6 2 3+ - 8+", "skills": "Block, Chainsaw, Dodge, Loner (4+), No Ball, Saboteur, Secret Weapon, Stunty", "note": "Kick 'em While They're Down!"}, {"navn": "Puggy Baconbreath", "pris": 130, "hold": ["Bretonnian", "Gnome", "Halfling", "Human", "Imperial Nobility", "Norse", "Old World Alliance"], "stats": "5 3 3+ 3+ 8+", "skills": "Block, Dodge, Loner (3+), Nerves of Steel, Right Stuff, Stunty", "note": "Halfling Luck"}, {"navn": "Rashnak Backstabber", "pris": 130, "hold": ["Black Orc", "Chaos Dwarf", "Goblin", "Ogre", "Orc"], "stats": "7 3 3+ 5+ 8+", "skills": "Loner (4+), Shadowing, Sidestep, Sneaky Git, Stab", "note": "Toxin Connoisseur"}, {"navn": "Ripper Bolgrot", "pris": 250, "hold": ["Black Orc", "Chaos Dwarf", "Goblin", "Night Goblin", "Ogre", "Orc", "Skaven", "Snotling", "Underworld Denizens"], "stats": "5 6 5+ 4+ 10+", "skills": "Bullseye, Grab, Loner (4+), Mighty Blow, Regeneration, Throw Team-mate", "note": "Thinking Man's Troll"}, {"navn": "Rodney Roachbait", "pris": 70, "hold": ["Gnome", "Halfling", "Wood Elf"], "stats": "6 2 3+ 4+ 7+", "skills": "Catch, Diving Catch, Jump Up, Loner (4+), On the Ball, Sidestep, Stunty, Wrestle", "note": "Catch of the Day"}, {"navn": "Rowana Forestfoot", "pris": 160, "hold": ["Gnome", "Halfling", "Wood Elf"], "stats": "6 3 3+ 4+ 8+", "skills": "Dodge, Dump-off, Guard, Horns, Jump Up, Leap, Loner (4+)", "note": "Bounding Leap"}, {"navn": "Roxanna Darknail", "pris": 270, "hold": ["Dark Elf", "Elven Union", "High Elf", "Wood Elf"], "stats": "8 3 1+ 3+ 8+", "skills": "Dodge, Frenzy, Jump Up, Juggernaut, Leap, Loner (4+)", "note": "Slashing Nails"}, {"navn": "Rumbelow Sheepskin", "pris": 170, "hold": ["Gnome", "Halfling"], "stats": "6 3 3+ 5+ 8+", "skills": "Block, Horns, Juggernaut, Loner (4+), Tackle, Thick Skull", "note": "Ram"}, {"navn": "Scrappa Sorehead", "pris": 120, "hold": ["Black Orc", "Chaos Dwarf", "Goblin", "Night Goblin", "Ogre", "Orc", "Skaven", "Snotling", "Underworld Denizens"], "stats": "7 2 3+ 4+ 8+", "skills": "Dirty Player, Dodge, Loner (4+), Pogo, Right Stuff, Sprint, Stunty, Sure Feet", "note": "Yoink!"}, {"navn": "Scyla Anfingrimm", "pris": 200, "hold": ["Chaos Chosen", "Chaos Renegades", "Khorne", "Norse"], "stats": "5 5 4+ 6+ 10+", "skills": "Claws, Frenzy, Loner (4+), Mighty Blow, Prehensile Tail, Thick Skull, Unchannelled Fury", "note": "Fury of the Blood God"}, {"navn": "Skitter Stab-Stab", "pris": 170, "hold": ["Goblin", "Night Goblin", "Skaven", "Snotling", "Underworld Denizens"], "stats": "9 2 2+ 4+ 8+", "skills": "Dodge, Loner (4+), Prehensile Tail, Shadowing, Stab", "note": "Master Assassin"}, {"navn": "Skrorg Snowpelt", "pris": 240, "hold": ["Bretonnian", "Dwarf", "Human", "Imperial Nobility", "Norse", "Ogre", "Old World Alliance"], "stats": "5 5 4+ 6+ 9+", "skills": "Block, Claws, Disturbing Presence, Juggernaut, Loner (4+), Mighty Blow", "note": "Pump Up the Crowd"}, {"navn": "Skrull Halfheight", "pris": 150, "hold": ["Dwarf", "Necromantic Horror", "Ogre", "Shambling Undead", "Tomb Kings", "Vampire"], "stats": "6 3 4+ 3+ 9+", "skills": "Accurate, Loner (4+), Nerves of Steel, Pass, Regeneration, Sure Hands, Thick Skull", "note": "Strong Passing Game"}, {"navn": "Swiftvine Glimmershard", "pris": 110, "hold": ["Gnome", "Halfling", "Wood Elf"], "stats": "7 2 3+ 5+ 7+", "skills": "Disturbing Presence, Fend, Loner (4+), Sidestep, Stab, Stunty", "note": "Furious Outburst"}, {"navn": "The Black Gobbo", "pris": 210, "hold": ["Black Orc", "Chaos Dwarf", "Goblin", "Night Goblin", "Ogre", "Orc", "Skaven", "Snotling", "Underworld Denizens"], "stats": "6 2 3+ 3+ 8+", "skills": "Bombardier, Disturbing Presence, Dodge, Loner (3+), Sidestep, Sneaky Git, Stab", "note": "Sneakiest of the Lot"}, {"navn": "The Mighty Zug", "pris": 220, "hold": ["Bretonnian", "Dwarf", "Human", "Imperial Nobility", "Norse", "Ogre", "Old World Alliance"], "stats": "5 5 4+ 6+ 10+", "skills": "Block, Loner (4+), Mighty Blow, Unsteady", "note": "Crushing Blow"}, {"navn": "The Swift Twins", "pris": 300, "hold": ["Dark Elf", "Elven Union", "High Elf", "Wood Elf"], "stats": "", "skills": "Lucien Swift: 7 3 2+ 3+ 9+, Block, Loner (4+), Mighty Blow, Tackle; Valen Swift: 7 3 2+ 2+ 9+, Accurate, Loner (4+), Nerves of Steel, Pass, Safe Pass, Sure Hands", "note": "Et par: tæller som ét valg, men fylder to pladser"}, {"navn": "Thorsson Stoutmead", "pris": 170, "hold": ["Bretonnian", "Dwarf", "Human", "Imperial Nobility", "Norse", "Ogre", "Old World Alliance"], "stats": "6 3 4+ 3+ 8+", "skills": "Block, Drunkard, Loner (4+), Thick Skull", "note": "Beer Barrel Bash"}, {"navn": "Varag Ghoul-Chewer", "pris": 260, "hold": ["Black Orc", "Chaos Dwarf", "Goblin", "Ogre", "Orc"], "stats": "6 5 3+ 5+ 10+", "skills": "Block, Hatred (Undead), Jump Up, Loner (4+), Mighty Blow, Thick Skull, Unsteady", "note": "Krump and Smash"}, {"navn": "Wilhelm Chaney", "pris": 220, "hold": ["Necromantic Horror", "Tomb Kings", "Shambling Undead", "Vampire"], "stats": "8 4 3+ 4+ 9+", "skills": "Catch, Claws, Frenzy, Loner (4+), Regeneration, Wrestle", "note": "Savage Mauling"}, {"navn": "Willow Rosebark", "pris": 160, "hold": ["Gnome", "Halfling", "Wood Elf"], "stats": "6 4 3+ 5+ 9+", "skills": "Dauntless, Loner (4+), Sidestep, Thick Skull", "note": "Woodland Fury"}, {"navn": "Withergrasp Doubledrool", "pris": 170, "hold": ["Chaos Chosen", "Chaos Renegades", "Nurgle"], "stats": "6 3 3+ 4+ 9+", "skills": "Foul Appearance, Loner (4+), Prehensile Tail, Tackle, Tentacles, Two Heads, Wrestle", "note": "Watch Out!"}, {"navn": "Zolcath the Zoat", "pris": 220, "hold": ["Amazon", "Dark Elf", "Elven Union", "High Elf", "Lizardmen", "Wood Elf"], "stats": "5 5 4+ 5+ 10+", "skills": "Disturbing Presence, Juggernaut, Loner (4+), Mighty Blow, Prehensile Tail, Regeneration, Sure Feet", "note": "\"Excuse me, are you a Zoat?\""}, {"navn": "Zzharg Madeye", "pris": 130, "hold": ["Chaos Chosen", "Chaos Dwarf"], "stats": "4 4 4+ 3+ 10+", "skills": "Cannoneer, Hail Mary Pass, Loner (4+), Nerves of Steel, Secret Weapon, Thick Skull", "note": "\"Blastin' Solves Everything\""}]
};
