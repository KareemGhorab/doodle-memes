/**
 * Adds templates from the browser. There is no server: the page sends the
 * pictures to this project's GitHub repo as one commit, and the push makes
 * Vercel rebuild the site. GitHub decides who may do that, from the key.
 */
import type { Template, TemplateBox } from "@/engine/types";
import { creditsMarkdown } from "./credits-text";
import { LIMITS, formatBytes, templateFile, templateProblems, templatesJson, uniqueSlug } from "./rules";

const REPO = "https://api.github.com/repos/KareemGhorab/doodle-memes";
const BRANCH = "main";
const DATA_FILE = "src/data/templates.json";
const IMAGE_FOLDER = "public/templates/";
/** Someone else may push between reading the list and writing it. */
const ATTEMPTS = 3;

/** A new fine-grained key with the right permission filled in. Only the repo is left to pick. */
export const NEW_KEY_URL = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({
  name: "Doodle Memes uploads",
  description: "Lets the upload page add templates",
  target_name: "KareemGhorab",
  expires_in: "366",
  contents: "write",
})}`;

export interface NewTemplate {
  name: string;
  tags: string[];
  boxes: TemplateBox[];
  width: number;
  height: number;
  ext?: "jpg";
  image: Blob;
  thumb: Blob;
}

const NOT_ALLOWED = "This key can't change the doodle-memes repo. It needs access to that repo, with Contents set to Read and write.";

class GitHubError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

interface Request {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  raw?: boolean;
}

async function send(key: string, path: string, { method = "GET", body, raw }: Request = {}): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`${REPO}${path}`, {
      method,
      // GitHub lets browsers reuse answers for a minute, which would hide a commit made just now.
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${key}`,
        Accept: raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(body !== undefined && { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new GitHubError("GitHub can't be reached. Check your connection and try again.", 0);
  }
  if (response.ok) return response;
  throw new GitHubError(problemText(response), response.status);
}

function problemText({ status, headers }: Response): string {
  if (status === 401) return "GitHub didn't accept this key. It may have expired or been deleted.";
  const slowDown = status === 429 || headers.get("x-ratelimit-remaining") === "0" || headers.has("retry-after");
  if (slowDown) return "GitHub wants a break. Wait a few minutes and try again.";
  if (status === 403 || status === 404) return NOT_ALLOWED;
  return `GitHub had a problem (${status}). Try again in a moment.`;
}

async function sendJson<T>(key: string, path: string, request?: Request): Promise<T> {
  return (await send(key, path, request)).json() as Promise<T>;
}

/** Throws with a readable reason when the key is wrong or belongs to somebody else. */
export async function checkKey(key: string): Promise<void> {
  const repo = await sendJson<{ permissions?: { push?: boolean } }>(key, "");
  if (!repo.permissions?.push) throw new Error(NOT_ALLOWED);
}

async function toBase64(blob: Blob): Promise<string> {
  let binary = "";
  for (const byte of new Uint8Array(await blob.arrayBuffer())) binary += String.fromCharCode(byte);
  return btoa(binary);
}

interface Snapshot {
  commit: string;
  tree: string;
  templates: Template[];
  /** Size of everything in public/templates. */
  bytes: number;
}

async function readRepo(key: string): Promise<Snapshot> {
  const ref = await sendJson<{ object: { sha: string } }>(key, `/git/ref/heads/${BRANCH}`);
  const commit = ref.object.sha;
  const [head, list] = await Promise.all([
    sendJson<{ tree: { sha: string } }>(key, `/git/commits/${commit}`),
    send(key, `/contents/${DATA_FILE}?ref=${commit}`, { raw: true }).then((response) => response.json()),
  ]);
  if (!Array.isArray(list)) throw new Error("The template list in the repo can't be read, so nothing was added.");
  const { tree } = await sendJson<{ tree: { path: string; size?: number }[] }>(
    key,
    `/git/trees/${head.tree.sha}?recursive=1`,
  );
  const bytes = tree.reduce((sum, { path, size = 0 }) => (path.startsWith(IMAGE_FOLDER) ? sum + size : sum), 0);
  return { commit, tree: head.tree.sha, templates: list as Template[], bytes };
}

/** The list with the new entries at the end. Throws if the site would refuse to build with it. */
function extendList({ templates, bytes }: Snapshot, additions: readonly NewTemplate[]) {
  const taken = new Set(templates.map(({ slug }) => slug));
  const added = additions.map(({ name, tags, boxes, width, height, ext }): Template => {
    const slug = uniqueSlug(name, taken);
    taken.add(slug);
    const template: Template = {
      slug,
      name: name.trim(),
      ...(ext && { ext }),
      width,
      height,
      tags,
      kind: "custom",
      boxes,
      license: "owner-supplied",
      source: "",
      credit: "",
    };
    const problems = templateProblems(template);
    if (problems.length) throw new Error(`${name || "A picture"}: ${problems.join("; ")}.`);
    return template;
  });

  const all = [...templates, ...added];
  if (all.length > LIMITS.maxTemplates) {
    throw new Error(`That would make ${all.length} templates. The limit is ${LIMITS.maxTemplates}.`);
  }
  const total = additions.reduce((sum, { image, thumb }) => sum + image.size + thumb.size, bytes);
  if (total > LIMITS.maxTotalBytes) {
    throw new Error(`That would make the library ${formatBytes(total)}. The limit is ${formatBytes(LIMITS.maxTotalBytes)}.`);
  }
  return { all, added };
}

/** Adds everything in one commit, or nothing at all. Returns the finished entries. */
export async function publishTemplates(
  key: string,
  additions: readonly NewTemplate[],
  onProgress: (done: number) => void = () => {},
): Promise<Template[]> {
  // Checked first, so a full library is reported before anything is sent.
  let repo = await readRepo(key);
  extendList(repo, additions);

  const uploadBlob = async (blob: Blob) => {
    const body = { content: await toBase64(blob), encoding: "base64" };
    return (await sendJson<{ sha: string }>(key, "/git/blobs", { method: "POST", body })).sha;
  };
  const files: { image: string; thumb: string }[] = [];
  for (const { image, thumb } of additions) {
    files.push({ image: await uploadBlob(image), thumb: await uploadBlob(thumb) });
    onProgress(files.length);
  }

  for (let attempt = 1; ; attempt++) {
    const { all, added } = extendList(repo, additions);
    const file = (path: string, content: { sha: string } | { content: string }) => ({
      path,
      mode: "100644",
      type: "blob",
      ...content,
    });
    const tree = await sendJson<{ sha: string }>(key, "/git/trees", {
      method: "POST",
      body: {
        base_tree: repo.tree,
        tree: [
          ...added.flatMap((template, i) => [
            file(`${IMAGE_FOLDER}${templateFile(template)}`, { sha: files[i].image }),
            file(`${IMAGE_FOLDER}thumbs/${templateFile(template)}`, { sha: files[i].thumb }),
          ]),
          file(DATA_FILE, { content: templatesJson(all) }),
          file("CREDITS.md", { content: creditsMarkdown(all) }),
        ],
      },
    });
    const message = added.length === 1 ? `Add template: ${added[0].name}` : `Add ${added.length} templates`;
    const commit = await sendJson<{ sha: string }>(key, "/git/commits", {
      method: "POST",
      body: { message, tree: tree.sha, parents: [repo.commit] },
    });
    try {
      // Without force, GitHub refuses if the branch has moved on, so no commit is ever lost.
      await send(key, `/git/refs/heads/${BRANCH}`, { method: "PATCH", body: { sha: commit.sha, force: false } });
      return added;
    } catch (error) {
      const moved = error instanceof GitHubError && (error.status === 409 || error.status === 422);
      if (!moved || attempt === ATTEMPTS) throw error;
      repo = await readRepo(key);
    }
  }
}
