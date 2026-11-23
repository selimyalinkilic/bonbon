export interface ParsedBonbonTags {
  tagName?: string;
  bonbon?: {
    model?: { property: string; event: string };
    states?: string[];
    testidParts?: string[];
    motion?: string[];
    since?: string;
  };
}
export function parseBonbonTags(
  tags: { tagName: { getText(): string }; comment?: unknown }[],
): ParsedBonbonTags;
export function bonbonTagsPlugin(): { name: string; [phase: string]: unknown };
