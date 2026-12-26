import { describe, expect, test } from "bun:test";
import { DOCS_SEARCH_CLIENT_SNIPPET } from "../docs/client-search.ts";

interface FakeNode {
  nodeType: number;
  tagName?: string;
  className: string;
  text: string;
  attrs: Record<string, string>;
  children: FakeNode[];
  hidden: boolean;
  value: string;
  listeners: Record<string, Array<(e?: unknown) => void>>;
  clicked: boolean;
  classList: {
    toggle: (cls: string, force?: boolean) => void;
    contains: (cls: string) => boolean;
  };
  appendChild: (child: FakeNode) => FakeNode;
  setAttribute: (name: string, value: string) => void;
  getAttribute: (name: string) => string | null;
  querySelector: (sel: string) => FakeNode | null;
  querySelectorAll: (sel: string) => FakeNode[];
  addEventListener: (type: string, fn: (e?: unknown) => void) => void;
  dispatch: (type: string, event?: Record<string, unknown>) => void;
  focus: () => void;
  select: () => void;
  click: () => void;
  readonly textContent: string;
  textContentValue: string;
}

function createFakeElement(tagName: string): FakeNode {
  const node: FakeNode = {
    nodeType: 1,
    tagName: tagName.toLowerCase(),
    className: "",
    text: "",
    attrs: {},
    children: [],
    hidden: false,
    value: "",
    listeners: {},
    clicked: false,
    textContentValue: "",
    classList: {
      toggle(cls: string, force?: boolean) {
        const set = new Set(node.className.split(/\s+/).filter(Boolean));
        const shouldAdd = force === undefined ? !set.has(cls) : Boolean(force);
        if (shouldAdd) set.add(cls);
        else set.delete(cls);
        node.className = Array.from(set).join(" ");
      },
      contains(cls: string) {
        return node.className.split(/\s+/).filter(Boolean).includes(cls);
      },
    },
    appendChild(child: FakeNode) {
      if (child.nodeType === 11) {
        for (const c of child.children) node.children.push(c);
        child.children = [];
      } else {
        node.children.push(child);
      }
      return child;
    },
    setAttribute(name: string, value: string) {
      node.attrs[name] = value;
    },
    getAttribute(name: string) {
      return Object.hasOwn(node.attrs, name) ? node.attrs[name]! : null;
    },
    querySelector(sel: string) {
      if (sel === "[data-rin-search-close]") return null;
      return node.querySelectorAll(sel)[0] ?? null;
    },
    querySelectorAll(sel: string) {
      if (!sel.startsWith(".")) return [];
      const cls = sel.slice(1);
      return node.children.filter((c) => c.classList.contains(cls));
    },
    addEventListener(type: string, fn: (e?: unknown) => void) {
      node.listeners[type] = node.listeners[type] ?? [];
      node.listeners[type]!.push(fn);
    },
    dispatch(type: string, event: Record<string, unknown> = {}) {
      for (const fn of node.listeners[type] ?? []) {
        fn({
          preventDefault() {},
          stopImmediatePropagation() {},
          target: node,
          ...event,
        });
      }
    },
    focus() {},
    select() {},
    click() {
      node.clicked = true;
    },
    get textContent(): string {
      if (node.children.length === 0) return node.textContentValue;
      return node.children.map((c) => c.textContent).join("");
    },
    set textContent(v: string) {
      node.children = [];
      node.textContentValue = String(v);
    },
  };
  return node;
}

function createFakeText(text: string): FakeNode {
  const node = createFakeElement("#text");
  node.nodeType = 3;
  node.tagName = undefined;
  node.textContentValue = String(text);
  return node;
}

function createFakeFragment(): FakeNode {
  const frag = createFakeElement("#fragment");
  frag.nodeType = 11;
  frag.tagName = undefined;
  return frag;
}

function collectTagNames(node: FakeNode, out: Set<string> = new Set()): Set<string> {
  if (node.tagName) out.add(node.tagName);
  for (const child of node.children) collectTagNames(child, out);
  return out;
}

async function mountSearchSnippet(entries: unknown[]) {
  const modal = createFakeElement("div");
  modal.hidden = true;
  modal.setAttribute("data-search-index", "/assets/search.v1.zh.json");
  const trigger = createFakeElement("button");
  const searchInput = createFakeElement("input");
  const searchResults = createFakeElement("div");
  const searchEmpty = createFakeElement("div");
  const docListeners: Record<string, Array<(e?: unknown) => void>> = {};

  const fakeDocument = {
    activeElement: null,
    body: { style: { overflow: "" } },
    querySelector(sel: string) {
      if (sel === "[data-rin-search-modal]") return modal;
      if (sel === "[data-rin-search-input]") return searchInput;
      if (sel === "[data-rin-search-results]") return searchResults;
      if (sel === "[data-rin-search-empty]") return searchEmpty;
      return null;
    },
    querySelectorAll(sel: string) {
      if (sel === "[data-rin-search-trigger]") return [trigger];
      return [];
    },
    createElement: createFakeElement,
    createTextNode: createFakeText,
    createDocumentFragment: createFakeFragment,
    addEventListener(type: string, fn: (e?: unknown) => void) {
      docListeners[type] = docListeners[type] ?? [];
      docListeners[type]!.push(fn);
    },
  };

  const fakeFetch = async () => ({
    json: async () => entries,
  });

  const run = new Function(
    "document",
    "fetch",
    "trapFocus",
    "setDrawer",
    DOCS_SEARCH_CLIENT_SNIPPET,
  );
  run(fakeDocument, fakeFetch, () => {}, () => {});

  // Trigger openSearch to populate cachedEntries from fakeFetch
  trigger.dispatch("click");
  await new Promise((r) => setTimeout(r, 0));

  return { modal, searchInput, searchResults, searchEmpty };
}

describe("docs client search safe DOM rendering", () => {
  test("does not use innerHTML and compiles cleanly", () => {
    expect(DOCS_SEARCH_CLIENT_SNIPPET).not.toContain("innerHTML");
    expect(() => new Function(DOCS_SEARCH_CLIENT_SNIPPET)).not.toThrow();
  });

  test("allows only non-protocol-relative root paths and http/https URLs", async () => {
    const { searchInput, searchResults, searchEmpty } = await mountSearchSnippet([
      { title: "Doc Root", url: "/", excerpt: "token match root" },
      { title: "Doc Relative", url: "/v1/zh/guide/#intro", excerpt: "token match rel" },
      { title: "Doc HTTP", url: "http://example.com/docs", excerpt: "token match http" },
      { title: "Doc HTTPS", url: "https://docs.openrin.org/guide", excerpt: "token match https" },
      { title: "Evil JS", url: "javascript:alert(1)", excerpt: "token evil js" },
      { title: "Evil JS Upper", url: "JAVASCRIPT:alert(1)", excerpt: "token evil js2" },
      { title: "Evil Data", url: "data:text/html,<script>alert(1)</script>", excerpt: "token evil data" },
      { title: "Evil VB", url: "vbscript:msgbox(1)", excerpt: "token evil vb" },
      { title: "Evil ProtoRel", url: "//evil.com/phish", excerpt: "token evil slash" },
      { title: "Evil Backslash", url: "/\\evil.com/phish", excerpt: "token evil bslash" },
      { title: "Evil Newline", url: "java\nscript:alert(1)", excerpt: "token evil nl" },
      { title: "Bad Relative", url: "guide/index.html", excerpt: "token bad rel" },
      { title: "Empty URL", url: "   ", excerpt: "token empty" },
    ]);

    searchInput.value = "token";
    searchInput.dispatch("input");

    expect(searchEmpty.hidden).toBe(true);
    expect(searchResults.children).toHaveLength(4);
    expect(searchResults.children.map((el) => el.getAttribute("href"))).toEqual([
      "/",
      "/v1/zh/guide/#intro",
      "http://example.com/docs",
      "https://docs.openrin.org/guide",
    ]);
    expect(searchResults.children[0]!.classList.contains("is-selected")).toBe(true);
    expect(searchResults.children[1]!.classList.contains("is-selected")).toBe(false);
  });

  test("renders tampered HTML payloads strictly as text nodes with mark highlights", async () => {
    const xss = '<img src=x onerror="alert(1)">';
    const { searchInput, searchResults } = await mountSearchSnippet([
      {
        title: `Guide ${xss}`,
        section: `Sec ${xss}`,
        url: "/v1/en/safe",
        excerpt: `Excerpt match ${xss}`,
      },
    ]);

    searchInput.value = "match";
    searchInput.dispatch("input");

    expect(searchResults.children).toHaveLength(1);
    const anchor = searchResults.children[0]!;
    const tags = collectTagNames(anchor);
    expect(Array.from(tags).sort()).toEqual(["a", "div", "mark"]);
    expect(anchor.children[0]!.textContent).toBe(`Guide ${xss} · Sec ${xss}`);
    expect(anchor.children[1]!.textContent).toBe(`Excerpt match ${xss}`);
    const marks = anchor.children[1]!.children.filter((c) => c.tagName === "mark");
    expect(marks).toHaveLength(1);
    expect(marks[0]!.textContent).toBe("match");
  });

  test("shows empty state when all matched entries have unsafe URLs or query is cleared", async () => {
    const { searchInput, searchResults, searchEmpty } = await mountSearchSnippet([
      { title: "Unsafe", url: "javascript:void(0)", excerpt: "onlybad" },
      { title: "Valid", url: "/valid", excerpt: "gooditem" },
    ]);

    searchInput.value = "onlybad";
    searchInput.dispatch("input");
    expect(searchResults.children).toHaveLength(0);
    expect(searchEmpty.hidden).toBe(false);

    searchInput.value = "gooditem";
    searchInput.dispatch("input");
    expect(searchResults.children).toHaveLength(1);
    expect(searchEmpty.hidden).toBe(true);

    searchInput.value = "   ";
    searchInput.dispatch("input");
    expect(searchResults.children).toHaveLength(0);
    expect(searchEmpty.hidden).toBe(false);
  });

  test("supports ArrowDown, ArrowUp, and Enter keyboard selection", async () => {
    const { searchInput, searchResults } = await mountSearchSnippet([
      { title: "First", url: "/first", excerpt: "shared" },
      { title: "Second", url: "/second", excerpt: "shared" },
    ]);

    searchInput.value = "shared";
    searchInput.dispatch("input");
    expect(searchResults.children[0]!.classList.contains("is-selected")).toBe(true);

    searchInput.dispatch("keydown", { key: "ArrowDown" });
    expect(searchResults.children[0]!.classList.contains("is-selected")).toBe(false);
    expect(searchResults.children[1]!.classList.contains("is-selected")).toBe(true);

    searchInput.dispatch("keydown", { key: "Enter" });
    expect(searchResults.children[1]!.clicked).toBe(true);

    searchInput.dispatch("keydown", { key: "ArrowUp" });
    expect(searchResults.children[0]!.classList.contains("is-selected")).toBe(true);
  });
});
