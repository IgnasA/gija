import { expect, it } from "vitest";
import { FatalRunError } from "../src/errors.ts";
import { runWarmPool } from "../src/pool.ts";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

it("runs each group's first job alone before the rest start (cache warm-up)", async () => {
  const log: string[] = [];
  const job = (id: string) => async () => {
    log.push(`start ${id}`);
    await sleep(20);
    log.push(`end ${id}`);
    return id;
  };
  const { results } = await runWarmPool([[job("a1"), job("a2"), job("a3"), job("a4")], [job("b1"), job("b2")]], 3);
  expect(results.sort()).toEqual(["a1", "a2", "a3", "a4", "b1", "b2"]);
  // a1 finishes before any other a-job starts; group b starts only after group a is done.
  expect(log.indexOf("end a1")).toBeLessThan(log.indexOf("start a2"));
  expect(log.indexOf("end a1")).toBeLessThan(log.indexOf("start a3"));
  expect(log.indexOf("end b1")).toBeLessThan(log.indexOf("start b2"));
  expect(Math.max(...["a2", "a3", "a4"].map((id) => log.indexOf(`end ${id}`)))).toBeLessThan(log.indexOf("start b1"));
  // the rest of group a ran in parallel
  expect(log.indexOf("start a3")).toBeLessThan(log.indexOf("end a2"));
});

it("stops on a fatal error and keeps completed results", async () => {
  const ok = (id: string) => async () => id;
  const fatal = async (): Promise<string> => {
    throw new FatalRunError("credit balance is too low");
  };
  const { results, abortedReason } = await runWarmPool([[ok("a1"), fatal, ok("a3")], [ok("b1")]], 1);
  expect(abortedReason).toMatch(/credit/);
  expect(results).toContain("a1");
  expect(results).not.toContain("b1");
});
