import { CoreEvents } from './core-events';
import {
  AnalyticsEventCategory,
  createAnalyticsEvent,
  getAnalyticsEventCategory,
  getAnalyticsEventType,
} from './event';

describe('createAnalyticsEvent', () => {
  it('joins the category and type with a colon', () => {
    expect(createAnalyticsEvent('click', AnalyticsEventCategory.Statistics)).toBe('statistics:click');
  });

  it.each(Object.values(AnalyticsEventCategory))('supports the %s category', (category) => {
    expect(createAnalyticsEvent('custom', category)).toBe(`${category}:custom`);
  });

  it('keeps the type as given', () => {
    expect(createAnalyticsEvent('doubleClick', AnalyticsEventCategory.Marketing)).toBe('marketing:doubleClick');
  });

  it('allows an empty type', () => {
    expect(createAnalyticsEvent('', AnalyticsEventCategory.Necessary)).toBe('necessary:');
  });
});

describe('getAnalyticsEventCategory', () => {
  it.each(Object.values(AnalyticsEventCategory))('returns the %s category of an event', (category) => {
    expect(getAnalyticsEventCategory(createAnalyticsEvent('custom', category))).toBe(category);
  });

  it('returns the category of core events', () => {
    expect(getAnalyticsEventCategory(CoreEvents.Error)).toBe(AnalyticsEventCategory.Necessary);
    expect(getAnalyticsEventCategory(CoreEvents.Identify)).toBe(AnalyticsEventCategory.Marketing);
    expect(getAnalyticsEventCategory(CoreEvents.Click)).toBe(AnalyticsEventCategory.Statistics);
  });

  it('ignores colons in the type', () => {
    expect(getAnalyticsEventCategory(createAnalyticsEvent('a:b', AnalyticsEventCategory.Marketing))).toBe(
      AnalyticsEventCategory.Marketing,
    );
  });
});

describe('getAnalyticsEventType', () => {
  it('returns the type of an event', () => {
    expect(getAnalyticsEventType(createAnalyticsEvent('submit', AnalyticsEventCategory.Statistics))).toBe('submit');
  });

  it('returns the type of core events', () => {
    expect(getAnalyticsEventType(CoreEvents.PageView)).toBe('pageView');
    expect(getAnalyticsEventType(CoreEvents.Error)).toBe('error');
  });

  it('keeps colons in the type', () => {
    expect(getAnalyticsEventType(createAnalyticsEvent('a:b', AnalyticsEventCategory.Statistics))).toBe('a:b');
  });

  it('returns an empty string for an empty type', () => {
    expect(getAnalyticsEventType(createAnalyticsEvent('', AnalyticsEventCategory.Preferences))).toBe('');
  });
});
