import { describe, expect, it } from "vitest";
import { youtubeId } from "@/lib/youtube";

describe("youtubeId", () => {
  it("reads watch, short and embed links", () => {
    expect(youtubeId("https://www.youtube.com/watch?v=ysz5S6PUM-U")).toBe("ysz5S6PUM-U");
    expect(youtubeId("https://youtu.be/ysz5S6PUM-U?t=3")).toBe("ysz5S6PUM-U");
    expect(youtubeId("https://www.youtube.com/embed/ysz5S6PUM-U")).toBe("ysz5S6PUM-U");
  });
  it("rejects non-YouTube text", () => {
    expect(youtubeId("https://example.com")).toBeNull();
  });
});
