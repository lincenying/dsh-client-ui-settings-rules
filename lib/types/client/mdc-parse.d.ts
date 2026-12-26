/**
 * Browser-safe `.mdc` frontmatter parse/serialize for the Settings editor.
 * Mirrors `@lincenying/dsh-always-apply/src/parse.ts` without the `yaml` npm
 * dependency, which would leak `require("process")` into the client bundle.
 */
import type { ParsedMdcDocument, RuleApplyType, RuleFrontmatterInput, RuleWriteDocument } from '@lincenying/dsh-always-apply/types';
/**
 * Classify a rule from normalized frontmatter fields.
 * @param input - normalized frontmatter fields.
 * @returns the apply type.
 */
export declare function classifyApplyType(input: RuleFrontmatterInput): RuleApplyType;
/**
 * Normalize YAML `globs` (string, comma-separated string, or string array) to a clean list.
 * @param value - raw frontmatter globs value.
 * @returns trimmed non-empty glob patterns in order.
 */
export declare function normalizeGlobs(value: unknown): string[];
/**
 * Parse a leading `---` YAML frontmatter block and markdown body from an `.mdc` file.
 * @param raw - complete file text.
 * @returns classified document fields.
 */
export declare function parseMdcDocument(raw: string): ParsedMdcDocument;
/**
 * Serialize an editor document to `.mdc` text using the Settings write-back shapes.
 * @param doc - apply type, fields, and body.
 * @returns file text with YAML frontmatter and body.
 */
export declare function serializeMdcDocument(doc: RuleWriteDocument): string;
//# sourceMappingURL=mdc-parse.d.ts.map