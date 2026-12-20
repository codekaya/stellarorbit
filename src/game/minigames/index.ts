import type { PlanetId } from '../../chain/types';
import { bridge } from './bridge';
import { catchStars } from './catch';
import { hatch } from './hatch';
import { runes } from './runes';
import { trust } from './trust';
import type { MiniFactory } from './types';

export const MINIGAMES: Record<PlanetId, MiniFactory> = { birth: hatch, fuel: catchStars, trust, bridge, gift: runes };
