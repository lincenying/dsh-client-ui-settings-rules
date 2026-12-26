/**
 * Snapshot store for the Settings Rules page over `remote.projectRules`.
 * @module @firefly0621/dsh-client-ui-settings-rules
 */
import { type SnapshotStore } from '@deepseek-ai/dsh-client-store';
import type { RuleDetail, RuleListItem, RuleWriteInput } from '@lincenying/dsh-always-apply/types';
/** Default new-rule template: full `.mdc` document (frontmatter + body), Cursor-style. */
export declare const NEW_RULE_TEMPLATE = "---\nalwaysApply: true\n---\n\n";
/** Editor draft: filename + complete `.mdc` text (frontmatter included). */
export interface RuleDraft {
    /** Basename path under `.dsh/rules` without `.mdc` (create / rename). */
    readonly filename: string;
    /** Existing id when editing; omit when creating. */
    readonly previousId?: string;
    /** Complete file contents. */
    readonly content: string;
}
/** Observable page state. */
export interface RulesSettingsState {
    readonly status: 'idle' | 'loading' | 'ready' | 'error';
    /** Fatal load failure message. */
    readonly error: string | null;
    /** Non-fatal save/delete failure while the list stays usable. */
    readonly actionError: string | null;
    readonly items: readonly RuleListItem[];
    readonly draft: RuleDraft | null;
}
/** Minimal Typert remote face used by the store. */
export interface ProjectRulesRemoteFace {
    list(workspaceRoot?: string): Promise<RemoteResult<RuleListItem[]>>;
    read(workspaceRoot: string | undefined, id: string): Promise<RemoteResult<RuleDetail>>;
    write(workspaceRoot: string | undefined, input: RuleWriteInput): Promise<RemoteResult<RuleDetail>>;
    delete(workspaceRoot: string | undefined, id: string): Promise<RemoteResult<{
        ok: true;
    }>>;
}
type RemoteResult<T> = {
    readonly ok: true;
    readonly value: T;
} | {
    readonly ok: false;
    readonly error: {
        readonly code: string;
        readonly message: string;
    };
};
/**
 * Settings Rules page controller.
 */
export declare class RulesSettingsStore {
    private readonly remote;
    readonly store: SnapshotStore<RulesSettingsState>;
    /** Last workspace root passed to {@link load}; reused on connection reset. */
    private lastWorkspaceRoot;
    /**
     * @param remote - mounted `remote.projectRules` face.
     */
    constructor(remote: ProjectRulesRemoteFace);
    private set;
    /**
     * Load the rule list for a workspace root.
     * @param workspaceRoot - absolute session cwd, or undefined to use server default.
     *   Omit to reload the last root used by this store (connection-reset path).
     */
    load(workspaceRoot?: string): Promise<void>;
    /** Open a create draft with a Cursor-like Always template. */
    beginCreate(): void;
    /**
     * Open an edit draft for an existing rule (full `.mdc` text).
     * @param workspaceRoot - absolute session cwd, or undefined to use server default.
     * @param id - rule id.
     */
    beginEdit(workspaceRoot: string | undefined, id: string): Promise<void>;
    /** Clear the editor draft and return to the list. */
    cancelDraft(): void;
    /**
     * Parse the draft `.mdc` text and persist it.
     * @param workspaceRoot - absolute session cwd, or undefined to use server default.
     * @param draft - editor draft.
     */
    save(workspaceRoot: string | undefined, draft: RuleDraft): Promise<void>;
    /**
     * Delete a rule and reload.
     * @param workspaceRoot - absolute session cwd, or undefined to use server default.
     * @param id - rule id.
     */
    remove(workspaceRoot: string | undefined, id: string): Promise<void>;
}
/**
 * Resolve the on-disk id: explicit filename, else previous id, else first markdown heading, else `untitled-rule`.
 * @param filename - editor filename field.
 * @param content - full `.mdc` text.
 * @param previousId - id when editing.
 * @returns posix id without `.mdc`.
 */
export declare function resolveFilename(filename: string, content: string, previousId: string | undefined): string;
export {};
//# sourceMappingURL=store.d.ts.map