/** The generic character set (11x16-ish pixel SVGs). Ids match files in public/characters/. */
export interface CharInfo { id: string; name: string; w: number; h: number }

const RAW: [string, string, number, number][] = [
  ['54', 'Astronaut', 16, 17],
  ['68', 'Baby', 11, 19],
  ['60', 'Santa', 17, 19],
  ['52', 'Knight', 22, 21],
  ['5', 'Builder', 12, 18],
  ['57', 'Wizard', 15, 19],
  ['58', 'Sensei', 15, 17],
  ['2', 'Runner', 11, 16],
  ['43', 'Ranger', 11, 16],
  ['6', 'Chef', 16, 21],
  ['42', 'Skater', 12, 17],
  ['53', 'Nurse', 16, 19],
  ['66', 'Sailor', 12, 18],
  ['22', 'Cowboy', 16, 18],
  ['55', 'Viking', 16, 18],
  ['65', 'Monk', 11, 16],
  ['64', 'Mohawk', 11, 18],
  ['47', 'Punk', 16, 16],
  ['48', 'Popstar', 18, 18],
  ['63', 'Officer', 14, 19],
  ['59', 'Brawler', 13, 17],
  ['8', 'Scout', 20, 18],
  ['3', 'Zombie', 11, 16],
  ['39', 'Mummy', 12, 17],
  ['4', 'Ghost', 10, 16],
  ['56', 'Imp', 11, 18],
];

export const CHARS: CharInfo[] = RAW.map(([id, name, w, h]) => ({ id, name, w, h }));
export const DEFAULT_AVATAR = '54';

export function charInfo(id: string): CharInfo {
  return CHARS.find((c) => c.id === id) ?? CHARS[0];
}

export function charUrl(id: string): string {
  return `${import.meta.env.BASE_URL}characters/${id}.svg`;
}
