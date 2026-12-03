// Name the Final Boss — v3.
//
// The name: "The Invisible Wall".
//
// Every game has one, and every player has met it: the edge of the map,
// the boundary you were never meant to pass, running further than the
// world was built to go. The final boss is not a king on a throne and
// not a saint in a chapel — it is the wall itself. It has no health bar
// to empty and no pattern to learn, because it was never a fight. It
// was the end of the world, standing quietly where the road runs out.
// You do not defeat it. You turn back, or you stop existing past it.
//
// The program below carries that one name and nothing else. It checks
// the name against every rule of the gate, writes it to entry.txt,
// and reads the file back to prove the bytes on disk are the name.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The name, kept as words so the word count is structural, not counted
// by splitting a string after the fact.
const BOSS_WORDS = ["The", "Invisible", "Wall"] as const;
const BOSS_NAME = BOSS_WORDS.join(" ");
const OUTPUT_FILE = "entry.txt";

// Gate limits for this bounty.
const LONGEST_NAME = 60;
const MOST_WORDS = 3;
const LETTERS_AND_SPACES = /^[A-Za-z][A-Za-z ]*$/;

// Each broken rule becomes one plain-language complaint.
function problemsWith(name: string): string[] {
  const found: string[] = [];
  const letters = [...name];
  if (letters.length < 1 || letters.length > LONGEST_NAME) {
    found.push(`name must be 1-${LONGEST_NAME} characters, got ${letters.length}`);
  }
  if (name !== name.trim()) {
    found.push("name must not start or end with a space");
  }
  if (name.includes("\n") || name.includes("\r")) {
    found.push("name must fit on one line");
  }
  const words = name.split(" ").filter((part) => part !== "");
  if (words.length < 1 || words.length > MOST_WORDS) {
    found.push(`name must be 1-${MOST_WORDS} words, got ${words.length}`);
  }
  if (name !== words.join(" ")) {
    found.push("name must use single spaces between words");
  }
  if (/[.!?,;:]$/.test(name)) {
    found.push("name must not end in punctuation");
  }
  if (!LETTERS_AND_SPACES.test(name)) {
    found.push("name must be letters and spaces only");
  }
  // Boss names are titles: every word opens with a capital letter.
  for (const word of words) {
    if (word[0] !== word[0].toUpperCase()) {
      found.push(`word "${word}" must start with a capital letter`);
      break;
    }
  }
  return found;
}

function validate(name: string): void {
  const problems = problemsWith(name);
  if (problems.length > 0) {
    throw new Error(`invalid boss name: ${problems.join("; ")}`);
  }
}

// The grader runs this program from its own working directory, so the
// output folder is never a relative path. It comes from the environment
// when set, and otherwise sits next to this file.
function outputFolder(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  const here = dirname(fileURLToPath(import.meta.url));
  return resolve(here, "output");
}

function main(): void {
  validate(BOSS_NAME);

  const folder = outputFolder();
  if (!existsSync(folder)) {
    mkdirSync(folder, { recursive: true });
  }
  const target = join(folder, OUTPUT_FILE);

  // The file is the name and nothing else: no trailing newline, no
  // extra bytes, no second line.
  writeFileSync(target, BOSS_NAME, "utf8");

  const onDisk = readFileSync(target, "utf8");
  if (onDisk !== BOSS_NAME) {
    throw new Error(`entry.txt does not hold the boss name (got ${JSON.stringify(onDisk)})`);
  }

  const chars = [...BOSS_NAME].length;
  console.log(
    `entry: ${BOSS_NAME} — ${chars} characters, ${BOSS_WORDS.length} words (${BOSS_WORDS.join(" / ")}) — written to ${target}`,
  );
}

main();
