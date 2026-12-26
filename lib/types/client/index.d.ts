/** Project-rules Settings section: list/edit `.dsh/rules` via the host `projectRules` Remote. */
import type { Context as ClientContext } from '@deepseek-ai/cordis';
import { type RulesLocaleKey } from './locales.ts';
export type { RulesSectionInjected, RulesSectionProps } from './RulesSection.tsx';
export type { RulesLocaleKey } from './locales.ts';
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** Project rules Settings page copy. */
        'settings.rules': RulesLocaleKey;
    }
}
/** Services required by Settings registration and the Remote mount. */
export declare const inject: string[];
/**
 * Mount `projectRules` and register the Settings「规则」section.
 * Self-mounts the Remote contribution so official api-remotes need not depend on this opt-in plugin.
 * @param ctx - client root context.
 * @returns disposer that unmounts the Remote contribution.
 */
export declare function apply(ctx: ClientContext): Promise<() => Promise<void>>;
//# sourceMappingURL=index.d.ts.map