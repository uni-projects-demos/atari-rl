import joystickModes from "../../engine/singleplayer/joystick-modes.json";
import riverRaid from "../../engine/singleplayer/river_raid/games.json";
import seaquest from "../../engine/singleplayer/seaquest/games.json";
import type { GameInfo, MatchMode, ModelInfo, NamedEntity, PlayerSlot, ResCatalog } from "../types";
import catalog from "./fb-games.json";

type ModeSource = Pick<MatchMode, "key" | "left_label" | "right_label" | "user_controls"> & {
  players: PlayerSlot[];
};
type ModelSource = NamedEntity & Partial<ModelInfo>;
type GameSource = Pick<GameInfo, "key" | "label" | "description"> & {
  modes: string;
  models: ModelSource[];
};

const modePresets: ReadonlyMap<string, ModeSource[]> = new Map([
  ["singleplayer_joystick", joystickModes as ModeSource[]],
]);

function catalogMode({
  key,
  left_label,
  right_label,
  user_controls,
  players,
}: ModeSource): MatchMode {
  return {
    key,
    left_label,
    right_label,
    user_controls,
    players: players.map(
      ({ key, player_type, mirror = false, side }: PlayerSlot): PlayerSlot => ({
        key,
        player_type,
        mirror,
        side,
      }),
    ),
    is_user: players.some((slot: PlayerSlot): boolean => slot.player_type === "human"),
    available: true,
    error: null,
  };
}

function catalogModel(model: ModelSource): ModelInfo {
  return {
    id: model.id,
    name: model.name,
    uploaded: model.uploaded ?? false,
    default: model.default ?? false,
    default_model_ii: model.default_model_ii ?? false,
  };
}

function catalogGame({ key, label, description, modes, models }: GameSource): GameInfo {
  const preset: ModeSource[] | undefined = modePresets.get(modes);
  if (!preset) throw new Error(`Unknown mode preset: ${modes}`);
  return {
    key,
    label,
    description,
    modes: preset.map(catalogMode),
    models: models.map(catalogModel),
  };
}

export const fallbackCatalog: ResCatalog = {
  games: [...(catalog as ResCatalog).games, ...[riverRaid, seaquest].map(catalogGame)],
};
