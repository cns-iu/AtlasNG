import { APP_ID, makeStateKey, TransferState } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { IdGenerator, IdGeneratorConfig, provideIdGeneratorConfig } from './id-generator';

describe('IdGenerator', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  function setup(options?: { appId?: string; generatorConfig?: IdGeneratorConfig; randomValue?: number }): IdGenerator {
    if (options?.randomValue !== undefined) {
      vi.spyOn(Math, 'random').mockReturnValue(options.randomValue);
    }

    TestBed.configureTestingModule({
      providers: [
        { provide: APP_ID, useValue: options?.appId ?? 'ng' },
        provideIdGeneratorConfig(options?.generatorConfig ?? { infix: true }),
      ],
    });

    return TestBed.inject(IdGenerator);
  }

  it('generates ids with prefix, random infix, and an incrementing counter by default', () => {
    const generator = setup({ randomValue: 0.5 });
    const firstId = generator.getId('field');
    const secondId = generator.getId('field');

    expect(firstId).toMatch(/^field-[0-9a-f]+-0$/);
    expect(secondId).toMatch(/^field-[0-9a-f]+-1$/);
  });

  it('appends the suffix after the counter value', () => {
    const generator = setup({ generatorConfig: { infix: false } });

    expect(generator.getId('field', 'label')).toBe('field-0-label');
  });

  it('includes non-default app id in generated ids', () => {
    const generator = setup({ appId: 'atlas', randomValue: 0.5 });
    const id = generator.getId('field');

    expect(id).toMatch(/^field-atlas-[0-9a-f]+-0$/);
  });

  it('includes custom infix in generated ids', () => {
    const generator = setup({ appId: 'atlas', generatorConfig: { infix: 'custom' } });
    const id = generator.getId('field');

    expect(id).toBe('field-atlas-custom-0');
  });

  it('omits random infix when randomize is disabled', () => {
    const generator = setup({ appId: 'atlas', generatorConfig: { infix: false } });
    const id = generator.getId('field');

    expect(id).toBe('field-atlas-0');
  });

  it('reuses the random infix transferred from the server', () => {
    const key = makeStateKey<string>('atlasng-id-generator-infix');
    TestBed.configureTestingModule({
      providers: [{ provide: APP_ID, useValue: 'ng' }, provideIdGeneratorConfig({ infix: true })],
    });
    TestBed.inject(TransferState).set(key, 'abc123');
    const generator = TestBed.inject(IdGenerator);

    expect(generator.getId('field')).toBe('field-abc123-0');
  });

  it('stores the random infix for transfer to the browser', () => {
    const generator = setup({ randomValue: 0.5 });
    const [, infix] = generator.getId('field').split('-');

    expect(TestBed.inject(TransferState).get(makeStateKey<string>('atlasng-id-generator-infix'), null)).toBe(infix);
  });

  describe('getIds', () => {
    it('shares one counter value across the ids of a call', () => {
      const generator = setup({ generatorConfig: { infix: false } });

      expect(generator.getIds('ang-card', ['label', 'help-text'])).toEqual({
        label: 'ang-card-0-label',
        helpText: 'ang-card-0-help-text',
      });
    });

    it('increments the counter for following getId and getIds calls', () => {
      const generator = setup({ generatorConfig: { infix: false } });

      expect(generator.getId('field')).toBe('field-0');
      expect(generator.getIds('field', ['label'])).toEqual({ label: 'field-1-label' });
      expect(generator.getId('field')).toBe('field-2');
    });

    it('camelCases kebab-case, snake_case, and camelCase suffixes', () => {
      const generator = setup({ generatorConfig: { infix: false } });
      const ids = generator.getIds('x', ['help-text', 'error_message', 'helpLabel', 'XMLHttp', 'FOO_BAR', 'p2p-node']);

      expect(Object.keys(ids)).toEqual(['helpText', 'errorMessage', 'helpLabel', 'xmlHttp', 'fooBar', 'p2pNode']);
      expect(ids.errorMessage).toBe('x-0-error_message');
    });

    it('uses record keys and values for the record form', () => {
      const generator = setup({ generatorConfig: { infix: false } });

      expect(generator.getIds('ang-card', { title: 'heading', body: 'content-body' })).toEqual({
        title: 'ang-card-0-heading',
        body: 'ang-card-0-content-body',
      });
    });

    it('includes the app id and infix', () => {
      const generator = setup({ appId: 'atlas', generatorConfig: { infix: 'custom' } });

      expect(generator.getIds('field', ['label'])).toEqual({ label: 'field-atlas-custom-0-label' });
    });

    it('types the result keys for both overloads', () => {
      const generator = setup({ generatorConfig: { infix: false } });

      expectTypeOf(
        generator.getIds('x', ['help-text', 'error_message', 'helpLabel', 'XMLHttp', 'FOO_BAR', 'p2p-node']),
      ).toEqualTypeOf<Record<'helpText' | 'errorMessage' | 'helpLabel' | 'xmlHttp' | 'fooBar' | 'p2pNode', string>>();
      expectTypeOf(generator.getIds('x', { title: 'heading' })).toEqualTypeOf<Record<'title', string>>();
    });
  });
});
