import { z } from "zod";
import { KEYS, MODES } from "../pitch";
import { isChartNumeral } from "./chord";

const KeyEnum = z.enum(KEYS);

const Numeral = z.string().refine(isChartNumeral, { message: "not a numeral" });

const BarShape = z.union([z.tuple([Numeral]), z.tuple([Numeral, Numeral])]);

const SectionShape = z
  .object({
    label: z.string().min(1),
    // A section is one songbook block: 17 bars at most in the book (Blue Moon
    // of Kentucky's B Part), so 32 leaves room without admitting nonsense.
    bars: z.array(BarShape).min(1).max(32),
  })
  .strict();

/**
 * `.strict()` is the point: a chart carrying `lyrics` or `melody` is REJECTED,
 * not stripped, so the songbook's words cannot be written down in this format.
 */
export const ChartSchema = z
  .object({
    title: z.string().min(1),
    defaultKey: KeyEnum,
    mode: z.enum(MODES),
    sections: z.array(SectionShape).min(1),
  })
  .strict();
