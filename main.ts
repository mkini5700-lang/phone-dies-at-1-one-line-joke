import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line is built from its three beats, each a named constant, so the
// composition is visible and checkable instead of one opaque string —
// the three beats of a phone dying at 1% battery:
// - opening: the last percent, typing its goodbye one letter per second;
// - farewell: the goodbye itself, cut off mid-word;
// - punch: it dies, and the charger never even replies.
// The joke is the personification: the phone treats the charger as the
// one it loves, spends its final seconds on a love note to it, and the
// charger — the thing that could have saved it — stays silent. Warm,
// self-recognising (we have all watched that last percent drain),
// and the twist lands in one breath.
const OPENING_BEAT =
  "At 1%, my phone typed its goodbye one letter per second —";
const FAREWELL_BEAT = "'tell my charger I loved—'";
const PUNCH_BEAT = "— then died, and the charger never even replied.";

function buildLine(): string {
  return `${OPENING_BEAT} ${FAREWELL_BEAT} ${PUNCH_BEAT}`;
}

// Entry gate: /output/entry.txt must be UTF-8 text of 1 to 140
// characters, not only white space. This line is 133 chars.
const MIN_CHARS = 1;
const MAX_CHARS = 140;

const LINE = buildLine();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function validate(line: string): void {
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    fail(`entry is ${line.length} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("entry must be a single line");
  }
  if (line.trim().length === 0) {
    fail("entry must not be blank");
  }
  // The three beats must compose exactly: the line is nothing more
  // and nothing less than the beats joined with single spaces, in
  // order, each appearing exactly once. A startsWith check would let
  // trailing junk or a duplicated beat slip through the length gate.
  if (line !== buildLine()) {
    fail("entry is not exactly the composed beats");
  }
  const openingAt = line.indexOf(OPENING_BEAT);
  const farewellAt = line.indexOf(FAREWELL_BEAT);
  const punchAt = line.indexOf(PUNCH_BEAT);
  if (
    openingAt !== 0 ||
    farewellAt <= openingAt + OPENING_BEAT.length ||
    punchAt <= farewellAt + FAREWELL_BEAT.length
  ) {
    fail("entry beats are out of order");
  }
  if (line.indexOf(OPENING_BEAT, openingAt + 1) !== -1) {
    fail("entry repeats the opening beat");
  }
  if (line.indexOf(FAREWELL_BEAT, farewellAt + 1) !== -1) {
    fail("entry repeats the farewell beat");
  }
  if (line.indexOf(PUNCH_BEAT, punchAt + 1) !== -1) {
    fail("entry repeats the punch beat");
  }
  if (!line.endsWith(".")) {
    fail("entry must end with a period");
  }
  // The line's rhythm hangs on exactly three em dashes: one closing
  // the opening beat's clause, one cutting the farewell off mid-word,
  // one opening the punch. A missing or extra dash would flatten the
  // pauses the joke is timed on.
  const dashCount = line.split("—").length - 1;
  if (dashCount !== 3) {
    fail(`entry must hold exactly three em dashes, found ${dashCount}`);
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
  }
  if (!line.includes("1%")) {
    fail("entry must hold the concrete anchor: the last percent");
  }
  if (!line.includes("one letter per second")) {
    fail("entry must hold the concrete anchor: the slow goodbye");
  }
  if (!line.includes("charger")) {
    fail("entry must hold the concrete anchor: the charger");
  }
}

function main(): void {
  validate(LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${LINE.length} chars to ${target}`);
}

main();
