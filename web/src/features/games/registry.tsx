export interface GameDefinition {
  id: string;
  title: string;
  tagline: string;
  description: string;
  minPlayers: number;
  maxPlayers: number;
  badgeBg: string;
  icon: string;
  route: string;
}

export const GAME_CATALOG: GameDefinition[] = [
  {
    id: "skribbl",
    title: "Skribbl Chaos",
    tagline: "Fast-paced drawing & hilarious guessing.",
    description:
      "One player draws a secret prompt while everyone scrambles to guess it in real-time chat. Quick turns, custom word lists, and maximum laughter.",
    minPlayers: 2,
    maxPlayers: 12,
    badgeBg: "bg-amber-300",
    icon: "🎨",
    route: "/room/[roomCode]/skribbl",
  },
  {
    id: "codenames",
    title: "Codenames Espionage",
    tagline: "Two spymasters. One grid. Zero room for error.",
    description:
      "Compete in teams to identify all your secret agents on the board before the opposing team does, all guided by one-word clues.",
    minPlayers: 4,
    maxPlayers: 10,
    badgeBg: "bg-sky-300",
    icon: "🕵️",
    route: "/room/[roomCode]/codenames",
  },
];
