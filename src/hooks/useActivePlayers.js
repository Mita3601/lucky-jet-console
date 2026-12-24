import { useEffect, useRef, useState } from "react";
import {
  INITIAL_PLAYER_COUNT,
  PLAYER_COUNT_MAX,
  PLAYER_COUNT_MIN,
  PLAYER_TICK_MS,
} from "../lib/constants";

const INITIAL_HISTORY = Array.from({ length: 30 }, (_, index) =>
  Math.round(INITIAL_PLAYER_COUNT + Math.sin(index * 0.63) * 31 + Math.cos(index * 0.21) * 12),
);

export function useActivePlayers() {
  const [count, setCount] = useState(INITIAL_PLAYER_COUNT);
  const [history, setHistory] = useState(INITIAL_HISTORY);
  const currentCount = useRef(INITIAL_PLAYER_COUNT);
  const phase = useRef(0);
  const drift = useRef(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      phase.current += 0.38 + Math.random() * 0.24;
      drift.current = drift.current * 0.72 + (Math.random() - 0.5) * 7;

      const spike = Math.random() < 0.045 ? (Math.random() - 0.44) * 175 : 0;
      const wave = Math.sin(phase.current) * 13 + Math.sin(phase.current * 0.37) * 8;
      const next = Math.min(
        PLAYER_COUNT_MAX,
        Math.max(PLAYER_COUNT_MIN, Math.round(currentCount.current + wave + drift.current + spike)),
      );

      currentCount.current = next;
      setCount(next);
      setHistory((values) => [...values.slice(1), next]);
    }, PLAYER_TICK_MS);

    return () => window.clearInterval(timer);
  }, []);

  return { count, history };
}
