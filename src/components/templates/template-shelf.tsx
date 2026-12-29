"use client";

import { memo, useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ImageIcon, ImagePlusIcon, SearchIcon, ShuffleIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { uploadHref } from "@/components/upload/requested-name";
import { useUploadKey } from "@/components/upload/upload-key";
import categoryData from "@/data/categories.json";
import data from "@/data/templates.json";
import type { Template } from "@/engine";
import { cn } from "@/lib/utils";
import { sortBySimilarity, type TemplateCategory } from "@/library/categories";
import { thumbUrl } from "@/library/rules";
import { useRecentSlugs } from "./recent";
import { buildSearchIndex, matchesQuery } from "./search";

export interface TemplateShelfProps {
  selectedSlug: string | null;
  onPick: (template: Template) => void;
  className?: string;
}

const CATEGORIES: TemplateCategory[] = categoryData;

// The JSON import widens "kind" and "license" to string. pnpm templates:check
// guards the real values.
const TEMPLATES = sortBySimilarity(data as unknown as Template[], CATEGORIES);
const INDEX = buildSearchIndex(TEMPLATES);
const BY_SLUG = new Map(TEMPLATES.map((template) => [template.slug, template]));
const THUMB_EDGE = 240;

/** Found by its tag, so an upload tagged "egyptian" is listed there too. */
const EGYPTIAN = "egyptian";
const isEgyptian = ({ tags }: Template) => tags.some((tag) => tag.toLowerCase() === EGYPTIAN);

/** Slugs by category id. */
const CATEGORY_SLUGS = new Map(CATEGORIES.map(({ id, templates }) => [id, new Set(templates)]));

const FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "recent", label: "Recent" },
  { value: EGYPTIAN, label: "Egyptian" },
  { value: "doodle", label: "Doodles" },
  { value: "art", label: "Art" },
  { value: "photo", label: "Photos" },
  { value: "custom", label: "Custom" },
  ...CATEGORIES.map(({ id, label }) => ({ value: id, label })),
];

export function TemplateShelf({ selectedSlug, onPick, className }: TemplateShelfProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const typed = useDeferredValue(query);
  const recentSlugs = useRecentSlugs();
  const isOwner = Boolean(useUploadKey());
  const searchRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const searchId = useId();

  const recent = useMemo(
    () => recentSlugs.map((slug) => BY_SLUG.get(slug)).filter((entry): entry is Template => Boolean(entry)),
    [recentSlugs],
  );
  const filters = FILTERS.filter(({ value }) => {
    if (value === "all") return true;
    if (value === "recent") return recent.length > 0;
    if (value === EGYPTIAN) return TEMPLATES.some(isEgyptian);
    const slugs = CATEGORY_SLUGS.get(value);
    return TEMPLATES.some((template) => (slugs ? slugs.has(template.slug) : template.kind === value));
  });
  const active = filters.some(({ value }) => value === filter) ? filter : "all";

  const results = useMemo(() => {
    const matches = INDEX.filter((entry) => matchesQuery(entry, typed)).map((entry) => entry.template);
    if (active === "all") return matches;
    if (active === "recent") {
      const found = new Set(matches);
      return recent.filter((template) => found.has(template));
    }
    if (active === EGYPTIAN) return matches.filter(isEgyptian);
    const slugs = CATEGORY_SLUGS.get(active);
    return matches.filter((template) => (slugs ? slugs.has(template.slug) : template.kind === active));
  }, [typed, active, recent]);

  // It may still exist under another filter, and then there is nothing to add.
  const missing = results.length === 0 && !INDEX.some((entry) => matchesQuery(entry, typed));

  // A new list should start at its first result, not halfway down.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [typed, active]);

  // Keeps the memoised thumbs from re-rendering when the parent passes a new function.
  const pickRef = useRef(onPick);
  useEffect(() => {
    pickRef.current = onPick;
  }, [onPick]);
  const [pick] = useState(() => (template: Template) => pickRef.current(template));

  function surprise() {
    const pool = results.length > 0 ? results : TEMPLATES;
    const fresh = pool.filter((template) => template.slug !== selectedSlug);
    const choices = fresh.length > 0 ? fresh : pool;
    if (choices.length > 0) onPick(choices[Math.floor(Math.random() * choices.length)]);
  }

  function startOver() {
    setQuery("");
    setFilter("all");
    searchRef.current?.focus();
  }

  if (TEMPLATES.length === 0) return <NoTemplates className={className} />;

  return (
    <section
      aria-label="Templates"
      className={cn("@container/shelf flex min-h-0 min-w-0 flex-col gap-3", className)}
    >
      <div className="flex flex-col gap-3 px-1 pt-1">
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <label htmlFor={searchId} className="sr-only">
              Search templates
            </label>
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={searchRef}
              id={searchId}
              data-testid="template-search"
              type="text"
              role="searchbox"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Try tired, cat or side-eye"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && query) {
                  event.stopPropagation();
                  setQuery("");
                }
              }}
              className="h-11 pr-11 pl-9 text-base md:text-base"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
                className="absolute top-0 right-0 flex size-11 items-center justify-center doodle-radius-button text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-foreground"
              >
                <XIcon aria-hidden className="size-4" />
              </button>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            data-testid="template-random"
            title="Surprise me"
            onClick={surprise}
            className="h-11 border-2 px-3 text-base"
          >
            <ShuffleIcon aria-hidden />
            <span className="sr-only @md/shelf:not-sr-only">Surprise me</span>
          </Button>
        </div>

        <ToggleGroup
          type="single"
          variant="outline"
          spacing={2}
          aria-label="Filter templates"
          value={active}
          onValueChange={(value) => value && setFilter(value)}
          className="w-full flex-wrap"
        >
          {filters.map(({ value, label }) => (
            <ToggleGroupItem
              key={value}
              value={value}
              className="h-9 px-3 text-base data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
            >
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <p aria-live="polite" className="text-sm text-muted-foreground">
          {results.length === 1 ? "1 template" : `${results.length} templates`}
        </p>
      </div>

      {results.length > 0 ? (
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable]"
        >
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(8.5rem,100%),1fr))] gap-3 p-1 pb-4 @xl/shelf:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]">
            {results.map((template) => (
              <Thumb
                key={template.slug}
                template={template}
                selected={template.slug === selectedSlug}
                onPick={pick}
              />
            ))}
          </ul>
        </div>
      ) : (
        <Empty className="min-h-0 justify-start overflow-y-auto border-2 p-6 md:p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon aria-hidden />
            </EmptyMedia>
            <EmptyTitle>Nothing here by that name</EmptyTitle>
            <EmptyDescription className="text-base">
              Try a mood like bored or smug, an animal, or one shorter word.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {isOwner && missing && <AddTemplateLink name={typed}>Add this template</AddTemplateLink>}
            <Button
              type="button"
              variant={isOwner && missing ? "outline" : "default"}
              onClick={startOver}
              className="h-11 text-base"
            >
              Clear search
            </Button>
          </EmptyContent>
        </Empty>
      )}
    </section>
  );
}

/** Only for devices that hold the owner's key, like the link in the header. */
function AddTemplateLink({ name, children }: { name?: string; children: string }) {
  return (
    <Button asChild className="h-11 text-base">
      <Link href={uploadHref(name)} data-testid="add-missing-template">
        <ImagePlusIcon aria-hidden />
        {children}
      </Link>
    </Button>
  );
}

/** Searching and filtering make no sense until there is something to find. */
function NoTemplates({ className }: { className?: string }) {
  const isOwner = Boolean(useUploadKey());
  return (
    <section aria-label="Templates" className={cn("flex min-h-0 min-w-0 flex-col p-1", className)}>
      <Empty className="min-h-0 overflow-y-auto border-2 p-6 md:p-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ImageIcon aria-hidden />
          </EmptyMedia>
          <EmptyTitle>No templates yet</EmptyTitle>
          <EmptyDescription className="text-base">
            {isOwner
              ? "Add the first one and it shows up here for everyone."
              : "New ones are coming. Until then, use a picture of your own from the Picture tab."}
          </EmptyDescription>
        </EmptyHeader>
        {isOwner && (
          <EmptyContent>
            <AddTemplateLink>Add a template</AddTemplateLink>
          </EmptyContent>
        )}
      </Empty>
    </section>
  );
}

interface ThumbProps {
  template: Template;
  selected: boolean;
  onPick: (template: Template) => void;
}

const Thumb = memo(function Thumb({ template, selected, onPick }: ThumbProps) {
  const { slug, name, width, height } = template;
  const scale = Math.min(1, THUMB_EDGE / Math.max(width, height));

  return (
    <li className="[contain-intrinsic-size:auto_11rem] [content-visibility:auto]">
      <button
        type="button"
        data-testid={`template-${slug}`}
        aria-pressed={selected}
        onClick={() => onPick(template)}
        className={cn(
          "group flex h-full w-full cursor-pointer flex-col gap-1.5 doodle-radius-card border-2 border-transparent p-1.5 text-left outline-none transition-colors",
          "hover:border-border hover:bg-accent",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground",
          selected && "border-primary bg-accent",
        )}
      >
        <span className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-md bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export with images unoptimised: next/image would only add script */}
          <img
            src={thumbUrl(template)}
            alt=""
            width={Math.round(width * scale)}
            height={Math.round(height * scale)}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="size-full object-contain"
          />
        </span>
        <span dir="auto" className="line-clamp-2 px-0.5 text-base leading-tight">
          {name}
        </span>
      </button>
    </li>
  );
});
