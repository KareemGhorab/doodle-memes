import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Template } from "@/engine/types";
import { checkKey, publishTemplates, type NewTemplate } from "./publish";
import { LIMITS, defaultBoxes, templateProblems } from "./rules";

const existing: Template = {
  slug: "big-mood",
  name: "Big mood",
  width: 1200,
  height: 800,
  tags: [],
  kind: "custom",
  boxes: defaultBoxes(),
  license: "owner-supplied",
  source: "",
  credit: "",
};

const picture = (overrides: Partial<NewTemplate> = {}): NewTemplate => ({
  name: "Big mood",
  tags: ["mood"],
  boxes: defaultBoxes(),
  width: 900,
  height: 600,
  image: new Blob(["picture"]),
  thumb: new Blob(["thumb"]),
  ...overrides,
});

interface TreeEntry {
  path: string;
  sha?: string;
  content?: string;
}

/** Just enough of GitHub: a branch, its template list, and the objects sent to it. */
class FakeGitHub {
  list: Template[] = [existing];
  head = "commit-0";
  imageBytes = 1000;
  canPush = true;
  /** Answers for the next calls whose "METHOD path" starts with the key. */
  failures = new Map<string, Response>();
  /** Runs once, right before the branch is moved. */
  beforeMove: (() => void) | null = null;
  calls: string[] = [];
  blobs: string[] = [];
  trees: { base_tree: string; tree: TreeEntry[] }[] = [];
  commits: { message: string; parents: string[] }[] = [];

  fetch = async (url: string, init: RequestInit): Promise<Response> => {
    const path = url.replace("https://api.github.com/repos/KareemGhorab/doodle-memes", "");
    const call = `${init.method} ${path}`;
    this.calls.push(call);
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer secret");
    for (const [start, response] of this.failures) if (call.startsWith(start)) return response.clone();
    const body = init.body ? JSON.parse(init.body as string) : null;

    if (call === "GET ") return Response.json({ permissions: { push: this.canPush } });
    if (call === "GET /git/ref/heads/main") return Response.json({ object: { sha: this.head } });
    if (call.startsWith("GET /git/commits/")) return Response.json({ tree: { sha: `tree-of-${this.head}` } });
    if (call.startsWith("GET /contents/src/data/templates.json")) return Response.json(this.list);
    if (call.startsWith("GET /git/trees/")) {
      return Response.json({ tree: [{ path: "public/templates/a.webp", size: this.imageBytes }, { path: "x", size: 9e9 }] });
    }
    if (call === "POST /git/blobs") {
      this.blobs.push(atob(body.content));
      return Response.json({ sha: `blob-${this.blobs.length}` });
    }
    if (call === "POST /git/trees") {
      this.trees.push(body);
      return Response.json({ sha: `new-tree-${this.trees.length}` });
    }
    if (call === "POST /git/commits") {
      this.commits.push(body);
      return Response.json({ sha: `new-commit-${this.commits.length}` });
    }
    if (call === "PATCH /git/refs/heads/main") {
      expect(body.force).toBe(false);
      this.beforeMove?.();
      this.beforeMove = null;
      if (this.commits.at(-1)!.parents[0] !== this.head) return new Response(null, { status: 422 });
      this.head = body.sha;
      return Response.json({});
    }
    throw new Error(`Unexpected call: ${call}`);
  };
}

let github: FakeGitHub;
beforeEach(() => {
  github = new FakeGitHub();
  vi.stubGlobal("fetch", github.fetch);
});
afterEach(() => vi.unstubAllGlobals());

const savedList = (tree: TreeEntry[]) =>
  JSON.parse(tree.find(({ path }) => path === "src/data/templates.json")!.content!) as Template[];

describe("checkKey", () => {
  it("accepts a key that can write", async () => {
    await expect(checkKey("secret")).resolves.toBeUndefined();
  });

  it("refuses somebody else's key", async () => {
    github.canPush = false;
    await expect(checkKey("secret")).rejects.toThrow("can't change the doodle-memes repo");
  });

  it("explains an expired key, a rate limit and no connection", async () => {
    github.failures.set("GET ", new Response(null, { status: 401 }));
    await expect(checkKey("secret")).rejects.toThrow("may have expired");
    github.failures.set("GET ", new Response(null, { status: 403, headers: { "x-ratelimit-remaining": "0" } }));
    await expect(checkKey("secret")).rejects.toThrow("Wait a few minutes");
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("Failed to fetch")));
    await expect(checkKey("secret")).rejects.toThrow("can't be reached");
  });
});

describe("publishTemplates", () => {
  it("sends pictures, list and credits as one commit on top of the branch", async () => {
    const progress: number[] = [];
    const added = await publishTemplates(
      "secret",
      [picture(), picture({ name: "ضحك", ext: "jpg" })],
      (done) => progress.push(done),
    );

    expect(added.map(({ slug }) => slug)).toEqual(["big-mood-2", "template"]);
    expect(github.blobs).toEqual(["picture", "thumb", "picture", "thumb"]);
    expect(progress).toEqual([1, 2]);
    expect(github.trees).toHaveLength(1);
    const { base_tree, tree } = github.trees[0];
    expect(base_tree).toBe("tree-of-commit-0");
    expect(tree.map(({ path, sha }) => [path, sha])).toEqual([
      ["public/templates/big-mood-2.webp", "blob-1"],
      ["public/templates/thumbs/big-mood-2.webp", "blob-2"],
      ["public/templates/template.jpg", "blob-3"],
      ["public/templates/thumbs/template.jpg", "blob-4"],
      ["src/data/templates.json", undefined],
      ["CREDITS.md", undefined],
    ]);
    const list = savedList(tree);
    expect(list.map(({ name }) => name)).toEqual(["Big mood", "Big mood", "ضحك"]);
    expect(list.flatMap(templateProblems)).toEqual([]);
    expect(tree.at(-1)!.content).toContain("**ضحك**");
    expect(github.commits).toEqual([{ message: "Add 2 templates", tree: "new-tree-1", parents: ["commit-0"] }]);
    expect(github.head).toBe("new-commit-1");
  });

  it("starts from the new list when somebody else pushed meanwhile", async () => {
    github.beforeMove = () => {
      github.head = "commit-1";
      github.list = [existing, { ...existing, slug: "big-mood-2" }];
    };
    const [added] = await publishTemplates("secret", [picture()]);
    expect(added.slug).toBe("big-mood-3");
    expect(github.blobs).toHaveLength(2);
    expect(github.commits.map(({ parents }) => parents[0])).toEqual(["commit-0", "commit-1"]);
    expect(savedList(github.trees[1].tree)).toHaveLength(3);
  });

  it("sends nothing when the library would get too big", async () => {
    github.imageBytes = LIMITS.maxTotalBytes;
    await expect(publishTemplates("secret", [picture()])).rejects.toThrow("The limit is 80.0 MB");
    github.imageBytes = 0;
    github.list = Array.from({ length: LIMITS.maxTemplates }, (_, i) => ({ ...existing, slug: `t-${i}` }));
    await expect(publishTemplates("secret", [picture()])).rejects.toThrow("The limit is 500");
    expect(github.calls.filter((call) => !call.startsWith("GET"))).toEqual([]);
  });

  it("explains a key that can only read, and leaves the branch alone", async () => {
    github.failures.set("POST /git/blobs", new Response(null, { status: 403 }));
    await expect(publishTemplates("secret", [picture()])).rejects.toThrow("Read and write");
    expect(github.head).toBe("commit-0");
  });
});
