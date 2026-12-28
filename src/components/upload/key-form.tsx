"use client";

import { useId, useState, type FormEvent } from "react";
import { ExternalLinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { checkKey, NEW_KEY_URL } from "@/library/publish";
import { saveKey } from "./upload-key";

export function KeyForm() {
  const keyId = useId();
  const problemId = useId();
  const rememberId = useId();
  const [key, setKey] = useState("");
  const [remember, setRemember] = useState(true);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const typed = key.trim();
    if (!typed) {
      setProblem("Paste your key first.");
      return;
    }
    setBusy(true);
    setProblem("");
    try {
      await checkKey(typed);
      saveKey(typed, remember);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "That didn't work. Please try again.");
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="key-title" className="sketch-corners flex flex-col gap-5 border-2 bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-2">
        <h2 id="key-title" className="text-2xl font-bold">
          Unlock with your GitHub key
        </h2>
        <p className="text-lg">Only the site owner can add templates. You do this once on each device.</p>
      </div>

      <ol className="flex list-decimal flex-col gap-2 pl-6 text-lg">
        <li>
          <a
            href={NEW_KEY_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-4"
          >
            Create a key on GitHub
            <ExternalLinkIcon aria-hidden className="size-4" />
          </a>
        </li>
        <li>
          Under Repository access, choose <strong>Only select repositories</strong>, then <strong>doodle-memes</strong>.
        </li>
        <li>
          Check that Contents says <strong>Read and write</strong>, then generate the key and copy it.
        </li>
        <li>Paste it here.</li>
      </ol>

      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor={keyId} className="text-base">
            GitHub key
          </Label>
          <Input
            id={keyId}
            data-testid="github-key"
            type="password"
            autoComplete="off"
            spellCheck={false}
            value={key}
            onChange={(event) => setKey(event.target.value)}
            aria-invalid={problem !== ""}
            aria-describedby={problem ? problemId : undefined}
            className="h-11 text-base md:text-base"
          />
          {problem && (
            <p id={problemId} role="alert" className="text-base font-bold text-destructive">
              {problem}
            </p>
          )}
        </div>
        <div className="flex min-h-11 items-center gap-2">
          <Switch
            id={rememberId}
            checked={remember}
            onCheckedChange={setRemember}
            className="border-foreground data-[state=unchecked]:bg-foreground/30 dark:data-[state=unchecked]:bg-foreground/30"
          />
          <Label htmlFor={rememberId} className="py-3.5 text-base">
            Remember it on this device
          </Label>
        </div>
        <Button type="submit" data-testid="unlock" disabled={busy} className="h-11 text-base sm:self-start sm:px-8">
          {busy ? "Checking…" : "Unlock"}
        </Button>
      </form>
    </section>
  );
}
