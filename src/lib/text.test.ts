import { describe, it, expect } from "vitest";
import { squash, tuneSortKey } from "./text";

describe("tuneSortKey", () => {
  it("files a title without a leading A or The, in lower case", () => {
    expect(tuneSortKey("A Hundred Years From Now")).toBe("hundred years from now");
    expect(tuneSortKey("The Rocky Road")).toBe("rocky road");
    expect(tuneSortKey("Old Home Place")).toBe("old home place");
  });

  it("only drops the article when it is a whole first word", () => {
    expect(tuneSortKey("Angeline the Baker")).toBe("angeline the baker");
    expect(tuneSortKey("Theodore")).toBe("theodore");
  });
});

describe("squash", () => {
  it("keeps lower-case letters and digits only, so a search for 'ill fly' finds \"I'll Fly Away\"", () => {
    expect(squash("I'll Fly Away")).toBe("illflyaway");
    expect(squash("  ill fly  ")).toBe("illfly");
    expect(squash("1952 Vincent")).toBe("1952vincent");
  });

  it("is empty for text with no letters or digits", () => {
    expect(squash("")).toBe("");
    expect(squash("!!!")).toBe("");
  });
});
