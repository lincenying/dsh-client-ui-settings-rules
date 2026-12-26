/**
 * Keep Settings apply-mode controls in sync with `.mdc` frontmatter text.
 * @module @firefly0621/dsh-client-ui-settings-rules
 */
import type { RuleApplyType, RuleDetail, RuleSettingsApplyType } from '@lincenying/dsh-always-apply/types';
/** Apply modes offered in the Settings editor. */
export declare const APPLY_TYPES: readonly RuleSettingsApplyType[];
/**
 * Map a classified apply type to the Settings write-back subset.
 * Inactive rules default to Always when persisted from Settings.
 * @param applyType - classified apply mode from parsed frontmatter.
 * @returns Settings write-back apply mode.
 */
export declare function toSettingsApplyType(applyType: RuleApplyType): RuleSettingsApplyType;
/**
 * Serialize a rule detail to full `.mdc` text for the Settings editor.
 * @param detail - rule returned by `projectRules.read`.
 * @returns complete file text.
 */
export declare function detailToMdcContent(detail: RuleDetail): string;
/**
 * Read apply type from full `.mdc` text when parseable.
 * @param content - complete file text.
 * @returns apply type, or `null` when the document cannot be parsed.
 */
export declare function readApplyType(content: string): RuleApplyType | null;
/**
 * Read apply type + globs from full `.mdc` text; returns defaults when parse fails.
 * @param content - complete file text.
 * @returns apply type and newline-joined globs.
 */
export declare function readApplyControls(content: string): {
    readonly applyType: RuleApplyType;
    readonly globsText: string;
};
/**
 * Rewrite frontmatter so the document classifies as `applyType`, preserving body and description when possible.
 * @param content - current full `.mdc` text.
 * @param applyType - desired Cursor apply mode.
 * @param globs - optional Specific globs; defaults to existing patterns or all files.
 * @returns updated full document text.
 */
export declare function rewriteApplyType(content: string, applyType: RuleSettingsApplyType, globs?: readonly string[]): string;
/**
 * Rewrite frontmatter for a new apply mode while preserving body and description.
 * @param content - complete `.mdc` text.
 * @param applyType - selected apply mode.
 * @param globsText - glob lines when `applyType` is `specific`.
 * @returns updated file text.
 */
export declare function writeApplyControls(content: string, applyType: RuleSettingsApplyType, globsText: string): string;
/**
 * Update only the `globs` frontmatter while keeping Specific apply mode.
 * @param content - complete `.mdc` text.
 * @param globsText - newline-separated globs.
 * @returns updated file text, or the original content when parse fails.
 */
export declare function writeGlobs(content: string, globsText: string): string;
//# sourceMappingURL=mdc-controls.d.ts.map