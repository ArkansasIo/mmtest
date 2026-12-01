import type { GameDatabase } from "./types";
import { validateDatabase } from "./types";

export const emptyDatabase = (): GameDatabase => ({
  version: 1, items: [], spells: [], monsters: [], monsterZones: [],
  shops: [], chests: [], dialogues: [], maps: []
});

export function parseDatabase(json: string): GameDatabase {
  const value = JSON.parse(json) as GameDatabase;
  if (!value || value.version !== 1) throw new Error("Unsupported game database version");
  const errors = validateDatabase(value);
  if (errors.length) throw new Error("Invalid game database:\n- " + errors.join("\n- "));
  return value;
}

export function serializeDatabase(database: GameDatabase): string {
  const errors = validateDatabase(database);
  if (errors.length) throw new Error("Cannot export invalid database:\n- " + errors.join("\n- "));
  return JSON.stringify(database, null, 2) + "\n";
}
