import { describe, expect, it, vi } from "vitest";
import { checkUrl, htmlToText, isPrivateAddress, splitPages } from "./fetch-url";

describe("links the reader pastes", () => {
  it("blocks private, local and metadata addresses", () => {
    for (const ip of ["127.0.0.1", "10.1.2.3", "172.16.0.9", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:127.0.0.1"]) {
      expect(isPrivateAddress(ip), ip).toBe(true);
    }
    for (const ip of ["8.8.8.8", "103.10.20.30", "2606:4700::1111"]) expect(isPrivateAddress(ip), ip).toBe(false);
  });

  it("refuses non-web schemes, credentials, odd ports and local hosts", async () => {
    await expect(checkUrl("file:///etc/passwd")).rejects.toMatchObject({ code: "bad_url" });
    await expect(checkUrl("ftp://example.org/a.pdf")).rejects.toMatchObject({ code: "bad_url" });
    await expect(checkUrl("https://user:pw@example.org/")).rejects.toMatchObject({ code: "bad_url" });
    await expect(checkUrl("https://example.org:8443/")).rejects.toMatchObject({ code: "blocked_url" });
    await expect(checkUrl("http://localhost/admin")).rejects.toMatchObject({ code: "blocked_url" });
    await expect(checkUrl("http://169.254.169.254/latest/meta-data")).rejects.toMatchObject({ code: "blocked_url" });
    await expect(checkUrl("http://[::1]/")).rejects.toMatchObject({ code: "blocked_url" });
    await expect(checkUrl("not a link")).rejects.toMatchObject({ code: "bad_url" });
  });

  it("turns a web page into readable text without scripts, menus or footers", () => {
    const html = `<html><head><title>Scholarship &amp; Rules</title><style>p{}</style></head><body>
      <nav>Home | About</nav><main><h1>Guidebook</h1><p>Apply by <b>14 February 2027</b>.</p>
      <ul><li>Photo: JPG, max 500 KB</li><li>Transcript: PDF</li></ul><script>alert(1)</script></main>
      <footer>Copyright</footer></body></html>`;
    const { title, text } = htmlToText(html);
    expect(title).toBe("Scholarship & Rules");
    expect(text).toContain("Apply by 14 February 2027 .");
    expect(text).toContain("- Photo: JPG, max 500 KB");
    expect(text).not.toMatch(/alert|Home \| About|Copyright/);
  });

  it("splits long text into numbered pages at paragraph breaks", () => {
    const text = Array.from({ length: 10 }, (_, i) => `Paragraph ${i} `.repeat(60).trim()).join("\n\n");
    const pages = splitPages(text, 2000);
    expect(pages.length).toBeGreaterThan(2);
    expect(pages.map((p) => p.page)).toEqual(pages.map((_, i) => i + 1));
    expect(pages.map((p) => p.text).join("\n\n")).toBe(text);
  });

  it("cuts one huge paragraph so no page is far over the size", () => {
    const text = "This is one sentence of a long web page. ".repeat(600).trim();
    const pages = splitPages(text, 3500);
    expect(pages.length).toBeGreaterThan(5);
    expect(Math.max(...pages.map((p) => p.text.length))).toBeLessThanOrEqual(3600);
  });
});

describe("websites that refuse automatic reading", () => {
  it("names the refusal and points to Paste text", async () => {
    vi.resetModules();
    vi.doMock("node:dns/promises", () => ({ lookup: async () => [{ address: "93.184.216.34", family: 4 }] }));
    vi.stubGlobal("fetch", async () => new Response("Forbidden", { status: 403 }));
    const { fetchDocument } = await import("./fetch-url");
    await expect(fetchDocument("https://example.org/guidelines")).rejects.toMatchObject({ code: "blocked_by_site" });
    vi.unstubAllGlobals();
    vi.doUnmock("node:dns/promises");
  });
});

describe("dead links", () => {
  it("says the page was not found, with its own code", async () => {
    vi.resetModules();
    vi.doMock("node:dns/promises", () => ({ lookup: async () => [{ address: "93.184.216.34", family: 4 }] }));
    vi.stubGlobal("fetch", async () => new Response("Not Found", { status: 404 }));
    const { fetchDocument } = await import("./fetch-url");
    await expect(fetchDocument("https://example.org/old.pdf")).rejects.toMatchObject({ code: "page_not_found" });
    vi.unstubAllGlobals();
    vi.doUnmock("node:dns/promises");
  });
});
