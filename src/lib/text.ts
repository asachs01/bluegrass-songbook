/** "The" and "A" do not file a tune: "A Hundred Years" sorts under H. */
export function tuneSortKey(name: string): string {
  return name.replace(/^(a|the) /i, "").toLowerCase();
}

/** Lower-case letters and digits only, so a search for "ill fly" finds "I'll Fly Away". */
export function squash(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}
