export {
  CUSTOM_ELEMENT_REGISTRY,
  DOCUMENT,
  LOCAL_STORAGE,
  LOCATION,
  NAVIGATION,
  RESIZE_OBSERVER,
  SAFE_LOCAL_STORAGE,
  SAFE_SESSION_STORAGE,
  SESSION_STORAGE,
  WINDOW,
} from './lib/browser-tokens';
export {
  createConfigurationToken,
  type,
  type ConfigurationToken,
  type ConfigurationTokenOptions,
  type ConfigurationOf,
  type ConfigurationWithDefaults,
} from './lib/configuration-token';
export type { ProvidableToken } from './lib/utils/providable-token';
export {
  computedMessage,
  computedText,
  resolveText,
  type LocalizedMessage,
  type LocalizedText,
} from './lib/i18n/localization';
export {
  injectLocalizationContext,
  LocalizationContextRegistry,
  provideLocalizationContextFactory,
  type LocalizationContext,
  type PluralForms,
} from './lib/i18n/localization-context';
export {
  createMessageBundle,
  createMessageToken,
  injectMessages,
  injectUnresolvedMessages,
  type BundleMessages,
  type InjectMessagesOptions,
  type InjectUnresolvedMessagesOptions,
  type MessageBundle,
  type MessageBundleOptions,
  type MessageKeys,
  type MessageParams,
  type MessageParamsOptions,
  type MessageSource,
  type MessageToken,
  type MessageTokenOptions,
  type ResolvedMessages,
  type SelectedMessageKeys,
  type UnresolvedMessage,
  type UnresolvedMessages,
} from './lib/i18n/messages';
export { assertSingleFeature, type Feature } from './lib/features';
export { resolveInjector, type InjectorOptions } from './lib/utils/injector';
export { asSignal, asSignalWithDefault, type MaybeSignalLike, type SignalLike } from './lib/utils/signals';
export { SafeStorage } from './lib/utils/storage';
export { AngError, formatAngErrorCode } from './lib/errors';
