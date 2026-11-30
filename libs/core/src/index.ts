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
export type { ProvidableToken } from './lib/providable-token';
export {
  computedMessage,
  computedText,
  getLocalizationContext,
  injectLocalizationContext,
  resolveText,
  type LocalizationContext,
  type LocalizedMessage,
  type LocalizedText,
  type PluralForms,
} from './lib/localization';
export {
  createMessagesBundle,
  createMessagesToken,
  injectMessages,
  type InjectMessagesArgs,
  type InjectMessagesOptions,
  type MessageKeys,
  type MessageParams,
  type MessagesBundle,
  type MessagesBundleOptions,
  type MessagesSource,
  type MessagesToken,
  type MessagesTokenOptions,
  type PartialMessagesBundle,
  type ResolvedMessages,
} from './lib/messages';
export { assertSingleFeature, type Feature } from './lib/features';
export { resolveInjector, type InjectorOptions } from './lib/utils/injector';
export { asSignal, asSignalWithDefault, type MaybeSignalLike, type SignalLike } from './lib/utils/signals';
export { SafeStorage } from './lib/utils/storage';
export { AngError, formatAngErrorCode } from './lib/errors';
