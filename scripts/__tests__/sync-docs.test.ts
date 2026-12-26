import { describe, expect, test } from "bun:test";
import {
  FETCH_TIMEOUT_MS,
  fetchAndExtractRef,
  MAX_TARBALL_BYTES,
  readResponseBytesWithLimit,
} from "../sync-docs.ts";

function makeChunkedStream(chunks: Uint8Array[], onCancel: () => void): ReadableStream<Uint8Array> {
  let index = 0;
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      if (index >= chunks.length) {
        controller.close();
        return;
      }
      controller.enqueue(chunks[index]!);
      index += 1;
    },
    cancel() {
      onCancel();
    },
  });
}

describe("sync-docs fetch bounds", () => {
  test("exports expected default timeout and byte cap constants", () => {
    expect(FETCH_TIMEOUT_MS).toBe(30_000);
    expect(MAX_TARBALL_BYTES).toBe(50 * 1024 * 1024);
  });

  test("concatenates chunked stream bytes up to exact cap", async () => {
    let cancelled = false;
    const chunks = [
      new Uint8Array([1, 2, 3]),
      new Uint8Array([]),
      new Uint8Array([4, 5]),
    ];
    const res = new Response(makeChunkedStream(chunks, () => { cancelled = true; }), {
      headers: { "content-length": "5" },
    });

    const bytes = await readResponseBytesWithLimit(res, 5, "test@exact");
    expect(Array.from(bytes)).toEqual([1, 2, 3, 4, 5]);
    expect(cancelled).toBe(false);
  });

  test("cancels body and throws when content-length exceeds cap", async () => {
    let cancelled = false;
    const res = new Response(makeChunkedStream([new Uint8Array([1, 2])], () => { cancelled = true; }), {
      headers: { "content-length": "100" },
    });

    await expect(readResponseBytesWithLimit(res, 50, "openRin/docs@main")).rejects.toThrow(
      /exceeds max allowed size.*100 > 50/,
    );
    expect(cancelled).toBe(true);
  });

  test("cancels body and throws when streamed bytes exceed cap without accurate content-length", async () => {
    let cancelled = false;
    const chunks = [
      new Uint8Array(4),
      new Uint8Array(4),
      new Uint8Array(4),
    ];
    const res = new Response(makeChunkedStream(chunks, () => { cancelled = true; }), {
      headers: { "content-length": "4" },
    });

    await expect(readResponseBytesWithLimit(res, 6, "openRin/Rin@main")).rejects.toThrow(
      /exceeds max allowed size.*> 6/,
    );
    expect(cancelled).toBe(true);
  });

  test("fetchAndExtractRef passes an AbortSignal timeout and rejects oversized responses", async () => {
    const originalFetch = globalThis.fetch;
    let receivedSignal: AbortSignal | undefined;
    let cancelled = false;

    globalThis.fetch = Object.assign(
      async (_input: RequestInfo | URL, init?: RequestInit) => {
        receivedSignal = init?.signal ?? undefined;
        return new Response(makeChunkedStream([new Uint8Array(1)], () => { cancelled = true; }), {
          status: 200,
          headers: { "content-length": String(MAX_TARBALL_BYTES + 1) },
        });
      },
      { preconnect: originalFetch.preconnect },
    );

    try {
      await expect(fetchAndExtractRef("openRin/docs", "main", "/tmp/unused-dest")).rejects.toThrow(
        /exceeds max allowed size/,
      );
      expect(receivedSignal).toBeInstanceOf(AbortSignal);
      expect(cancelled).toBe(true);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  test("fetchAndExtractRef cancels body on non-OK HTTP responses", async () => {
    const originalFetch = globalThis.fetch;
    let cancelled = false;

    globalThis.fetch = Object.assign(
      async () => {
        return new Response(makeChunkedStream([new Uint8Array([65])], () => { cancelled = true; }), {
          status: 503,
        });
      },
      { preconnect: originalFetch.preconnect },
    );

    try {
      await expect(fetchAndExtractRef("openRin/docs", "main", "/tmp/unused-dest")).rejects.toThrow(
        /HTTP 503/,
      );
      expect(cancelled).toBe(true);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
