import { type JSX, useEffect, useState } from "react";
import type { GameInfo, MatchModeKey, ModeCatalog } from "@/types";
import GameLib from "../components/GameLib";
import ModeLib from "../components/ModeLib";

interface LandingPageProps {
  games: GameInfo[];
  modes: ModeCatalog[];
  selectedMode: MatchModeKey;
  onMode: (mode: MatchModeKey) => void;
  onPlay: (gameKey: string, modeKey: MatchModeKey) => void;
}

const GAME_FONT: string = '1em "Press Start 2P"';

export default function LandingPage({
  games,
  modes,
  selectedMode,
  onMode,
  onPlay,
}: LandingPageProps): JSX.Element | null {
  const [fontReady, setFontReady] = useState((): boolean => document.fonts.check(GAME_FONT));

  useEffect((): void => {
    const reveal: () => void = (): void => setFontReady(true);
    void document.fonts.load(GAME_FONT).then(reveal, reveal);
  }, []);

  if (!fontReady) return null;
  return (
    <>
      <ModeLib modes={modes} selected={selectedMode} onSelect={onMode} />
      <GameLib games={games} modeKey={selectedMode} onPlay={onPlay} />
    </>
  );
}
