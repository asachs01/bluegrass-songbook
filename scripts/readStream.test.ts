import { describe, it, expect } from "vitest";
import { readAll } from "./readStream.ts";

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);

async function* later(chunks: Uint8Array[], waitMs: number): AsyncGenerator<Uint8Array> {
  for (const chunk of chunks) {
    await new Promise((resolve) => setTimeout(resolve, waitMs));
    yield chunk;
  }
}

// The script reads the leader's post from a pipe. `readFileSync(0)` fails with
// EAGAIN when the pipe has nothing yet, even if the post is on its way, so the
// script waits on the stream instead; these are the cases a stream can be in.
describe("readAll", () => {
  it("reads a stream that ends without a word as the empty string", async () => {
    expect(await readAll(later([], 0))).toBe("");
  });

  it("waits for a post that arrives late", async () => {
    expect(await readAll(later([bytes("Shady Grove — G\n")], 30))).toBe("Shady Grove — G\n");
  });

  it("joins the pieces in order", async () => {
    expect(await readAll(later([bytes("Shady Grove — G\n"), bytes("Angeline the Baker — D\n")], 1))).toBe(
      "Shady Grove — G\nAngeline the Baker — D\n",
    );
  });

  // "—" is three bytes. A pipe may cut anywhere, and decoding each piece alone would turn the dash into junk.
  it("does not break a character that is cut between two pieces", async () => {
    const whole = bytes("Shady Grove — G");
    const cut = whole.indexOf(0xe2) + 1;
    expect(await readAll(later([whole.slice(0, cut), whole.slice(cut)], 1))).toBe("Shady Grove — G");
  });

  it("takes text pieces as they are", async () => {
    async function* text(): AsyncGenerator<string> {
      yield "Shady ";
      yield "Grove — G";
    }
    expect(await readAll(text())).toBe("Shady Grove — G");
  });
});
