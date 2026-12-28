"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlusIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { publishTemplates } from "@/library/publish";
import { nameFromFile } from "@/library/rules";
import { shrinkPicture } from "@/library/shrink";
import { boxesFor } from "./layouts";
import { NewTemplateCard, type Draft } from "./new-template-card";
import { requestedName } from "./requested-name";
import { forgetKey } from "./upload-key";

/** Enough for a big batch without one commit taking minutes. */
const MAX_AT_ONCE = 20;

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : "That didn't work. Please try again.";
const count = (n: number) => (n === 1 ? "1 template" : `${n} templates`);

/** Accepts the Arabic comma too. */
const splitTags = (typed: string) => [...new Set(typed.split(/[,،\n]/).map((tag) => tag.trim()).filter(Boolean))];

type Status =
  | { step: "choosing" }
  | { step: "reading" }
  | { step: "sending"; done: number }
  | { step: "added"; names: string[] };

export function UploadForm({ uploadKey }: { uploadKey: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLParagraphElement>(null);
  /** The name someone searched for goes to one picture, not to every one after it. */
  const nameUsed = useRef(false);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [status, setStatus] = useState<Status>({ step: "choosing" });
  const [problem, setProblem] = useState("");
  const [dragging, setDragging] = useState(false);
  const busy = status.step === "reading" || status.step === "sending";
  const ready = drafts.length > 0 && drafts.every((draft) => draft.name.trim() !== "");

  // The form empties itself after a success, so move the reader to the good news.
  useEffect(() => {
    if (status.step === "added") doneRef.current?.focus();
  }, [status.step]);

  async function addFiles(files: File[]) {
    if (busy || files.length === 0) return;
    const room = MAX_AT_ONCE - drafts.length;
    if (files.length > room) toast.error(`You can add up to ${MAX_AT_ONCE} pictures at a time.`);
    setProblem("");
    setStatus({ step: "reading" });
    // One by one: phones run out of memory when they decode many photos together.
    for (const file of files.slice(0, room)) {
      try {
        const picture = await shrinkPicture(file);
        const wanted = nameUsed.current ? "" : requestedName(window.location.search);
        nameUsed.current = true;
        const draft: Draft = {
          id: crypto.randomUUID(),
          picture,
          name: wanted || nameFromFile(file.name),
          tags: "",
          layout: "both",
        };
        setDrafts((current) => [...current, draft]);
      } catch (error) {
        toast.error(`${file.name}: ${messageOf(error)}`);
      }
    }
    setStatus({ step: "choosing" });
  }

  async function publish() {
    setProblem("");
    setStatus({ step: "sending", done: 0 });
    try {
      const added = await publishTemplates(
        uploadKey,
        drafts.map(({ picture, name, tags, layout }) => ({
          ...picture,
          name,
          tags: splitTags(tags),
          boxes: boxesFor(layout),
        })),
        (done) => setStatus({ step: "sending", done }),
      );
      setDrafts([]);
      setStatus({ step: "added", names: added.map(({ name }) => name) });
    } catch (error) {
      setProblem(messageOf(error));
      setStatus({ step: "choosing" });
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {status.step === "added" && (
        <p
          ref={doneRef}
          tabIndex={-1}
          data-testid="upload-done"
          className="sketch-corners border-2 border-primary bg-card p-4 text-lg outline-none"
        >
          <strong>Added {status.names.length === 1 ? <bdi>{status.names[0]}</bdi> : count(status.names.length)}.</strong>{" "}
          The site is rebuilding now. Reload the editor in a minute or two to see it.
        </p>
      )}

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void addFiles(Array.from(event.dataTransfer.files));
        }}
        className={`sketch-corners flex flex-col items-center gap-3 border-2 border-dashed p-6 text-center sm:p-8 ${dragging ? "border-primary bg-accent" : "bg-card"}`}
      >
        <Button
          type="button"
          variant={drafts.length > 0 ? "outline" : "default"}
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="h-11 border-2 px-6 text-base"
        >
          <ImagePlusIcon aria-hidden />
          {status.step === "reading" ? "Getting them ready…" : drafts.length > 0 ? "Choose more" : "Choose pictures"}
        </Button>
        <p className="text-base text-muted-foreground">
          Or drop them here, up to {MAX_AT_ONCE} at a time. Big pictures are made smaller for you.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          data-testid="new-template-files"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            void addFiles(files);
          }}
        />
      </div>

      {drafts.length > 0 && (
        <>
          <p className="text-lg">
            Use <strong>egyptian</strong> as a search word to list a picture under Egyptian.
          </p>
          <ul className="flex flex-col gap-4">
            {drafts.map((draft) => (
              <NewTemplateCard
                key={draft.id}
                draft={draft}
                disabled={busy}
                onChange={(patch) =>
                  setDrafts((current) => current.map((d) => (d.id === draft.id ? { ...d, ...patch } : d)))
                }
                onRemove={() => setDrafts((current) => current.filter((d) => d.id !== draft.id))}
              />
            ))}
          </ul>
          <div className="flex flex-col gap-3">
            <p className="text-lg">
              These become public, on the site and in the GitHub repo. Only add pictures you have the right to use.
            </p>
            {problem && (
              <p role="alert" className="text-lg font-bold text-destructive">
                {problem}
              </p>
            )}
            <Button
              type="button"
              data-testid="publish-templates"
              disabled={busy || !ready}
              onClick={publish}
              className="h-12 text-lg sm:self-start sm:px-8"
            >
              {status.step === "sending"
                ? `Sending ${Math.min(status.done + 1, drafts.length)} of ${drafts.length}…`
                : `Add ${count(drafts.length)}`}
            </Button>
          </div>
        </>
      )}

      <Button
        type="button"
        variant="ghost"
        disabled={busy}
        onClick={forgetKey}
        className="h-11 self-start px-2 text-base text-muted-foreground"
      >
        Forget the key on this device
      </Button>
    </div>
  );
}
