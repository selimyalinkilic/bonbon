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

export function restoreOwnApi(
  decl: {
    events?: { name: string; type?: { text: string } }[];
    cssProperties?: { name: string; inheritedFrom?: { name: string } }[];
  },
  ownEventTypes?: ReadonlyMap<string, { text: string }>,
): void;
