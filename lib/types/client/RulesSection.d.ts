/**
 * Settings「规则」section: list / create / edit / delete `.dsh/rules/*.mdc` like Cursor
 * (apply-mode picker + full-document editor; frontmatter stays in the file text).
 */
import { type ReactNode } from 'react';
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots';
import type { RulesLocaleKey } from './locales.ts';
import { type RulesSettingsStore } from './store.ts';
/** Injected dependencies of {@link RulesSection}. */
export interface RulesSectionInjected {
    /** Page store. */
    controller: RulesSettingsStore;
    hooks: {
        /** Page snapshot bound by the UI renderer as useSnapshot. */
        snapshot: RulesSettingsStore['store'];
    };
    /** Section copy. */
    t: (key: RulesLocaleKey) => string;
}
/** Full component props from the settings.section outlet. */
export type RulesSectionProps = PropsRuntime<'settings.section'> & PropsLocale<'settings.rules'> & InjectFace<RulesSectionInjected> & {
    /** Bound by the renderer from hooks.snapshot. */
    useSnapshot: <T>(selector: (state: ReturnType<RulesSettingsStore['store']['getSnapshot']>) => T) => T;
};
/**
 * Render the project-rules Settings page.
 * @param props - runtime + inject face.
 * @returns section content.
 */
export declare function RulesSection(props: RulesSectionProps): ReactNode;
//# sourceMappingURL=RulesSection.d.ts.map