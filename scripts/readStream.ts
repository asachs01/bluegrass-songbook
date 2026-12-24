/**
 * The whole of a stream as text, read to its end.
 *
 * `set-setlist.ts` reads the leader's post from a pipe this way, not with
 * `readFileSync(0)`: that fails with EAGAIN, and a stack trace, when the pipe has
 * nothing in it yet, even if the post is on its way (`pbpaste` that is slow, or a
 * clipboard that is empty). Waiting on the stream gives the post when it comes
 * and an empty string when it never does.
 *
 * Bytes are decoded as one run, not piece by piece, because a pipe may cut a
 * multi-byte character (the "—" between a title and its key is three bytes)
 * between two pieces.
 */
export async function readAll(stream: AsyncIterable<Uint8Array | string>): Promise<string> {
  const decoder = new TextDecoder("utf-8");
  let text = "";
  for await (const piece of stream) {
    text += typeof piece === "string" ? piece : decoder.decode(piece, { stream: true });
  }
  return text + decoder.decode();
}
