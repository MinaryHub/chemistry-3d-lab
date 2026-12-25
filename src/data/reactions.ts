import { ReactionDef } from '../types/chemistry';
import { AQUEOUS_REACTIONS } from './reactions/aqueous';
import { GAS_AND_SPECIAL_REACTIONS } from './reactions/gasAndSpecial';
import { HALOGEN_REACTIONS } from './reactions/halogens';
import { METALS_AND_ORGANIC_REACTIONS } from './reactions/metalsAndOrganic';

export {
  ALLOY_NAMES,
  getReplayRecipeForReaction,
  KNOWN_REACTION_TOTAL,
  MISSION_SETUP_RECIPES,
  PRESETS
} from './reactions/presets';
export type { PresetDef, ReplayStage } from './reactions/presets';

export const REACTIONS: ReactionDef[] = [
  ...AQUEOUS_REACTIONS,
  ...GAS_AND_SPECIAL_REACTIONS,
  ...METALS_AND_ORGANIC_REACTIONS,
  ...HALOGEN_REACTIONS
];
