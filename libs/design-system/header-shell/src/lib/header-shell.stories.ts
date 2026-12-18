import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { applicationConfig, Args, argsToTemplate, type IStory, moduleMetadata } from '@storybook/angular';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { provideSkipLinkMessages, SkipLinkTarget } from '@atlasng/design-system/links/skip-link';
import preview from '@atlasng/design-system/storybook/preview';
import { HeaderShell, HeaderShellAction, HeaderShellNavigationItem } from './header-shell';
import { NavigationContainer } from './navigation-container/navigation-container';

const NAVIGATION_ITEMS: HeaderShellNavigationItem[] = [
  { id: 'link-1', label: 'Link 1', link: '/link-1', icon: { fontIcon: 'home' } },
  { id: 'link-2', label: 'Link 2', link: '/link-2', icon: { fontIcon: 'info' } },
  { id: 'link-3', label: 'Link 3', link: '/link-3', icon: { fontIcon: 'settings' } },
  { id: 'link-4', label: 'External Link', link: 'http://www.example.com', icon: { fontIcon: 'help' }, external: true },
];

const APP_MENU_ITEMS: HeaderShellNavigationItem[] = [
  { id: 'app-link-1', label: 'App Link 1', link: 'http://www.example.com', external: true },
  { id: 'app-link-2', label: 'App Link 2', link: 'http://www.example.com', external: true },
  { id: 'contact', label: 'Contact Us', link: 'mailto:info@example.com', divider: true },
];

const SOCIAL_MEDIA_IDS = ['linkedin', 'youtube', 'github', 'bluesky', 'instagram', 'facebook', 'x'];

/** Story-only args. */
interface WithMenuItems {
  /** Items for the navigation container's apps menu. */
  rightNavigationItems?: HeaderShellNavigationItem[];
}

/** Example app-wide actions projected into the header shell. */
const HEADER_ACTIONS = `
  <button matIconButton angHeaderShellAction type="button" matTooltip="Theme" aria-label="Change theme">
    <mat-icon fontIcon="dark_mode" />
  </button>
  <button matIconButton angHeaderShellAction type="button" matTooltip="Share" aria-label="Share this page">
    <mat-icon fontIcon="share" />
  </button>
`;

/**
 * Header shell tokens for a dark bar built from fixed color roles, which stay the same in light and dark themes.
 * The drawers keep their theme colors.
 */
const CUSTOM_BAR_COLORS = [
  '--ang-header-shell-container-color: var(--mat-sys-on-primary-fixed-variant)',
  '--ang-header-shell-logo-color: var(--mat-sys-primary-fixed)',
  '--ang-header-shell-icon-button-color: var(--mat-sys-primary-fixed-dim)',
  '--ang-header-shell-focus-outline-color: var(--mat-sys-primary-fixed)',
  '--ang-header-shell-divider-color: var(--mat-sys-primary-fixed-dim)',
  '--ang-header-shell-label-color: var(--mat-sys-primary-fixed)',
  '--ang-header-shell-underline-color: var(--mat-sys-primary-fixed-dim)',
].join('; ');

/**
 * Creates a story render function for the header shell and its navigation container.
 * @param actions Markup projected into the header shell's action slot.
 * @param style Inline style for the header shell, such as token values.
 * @returns The story render function.
 */
function renderHeaderShell(actions = '', style = ''): (args: Args) => IStory {
  return (args) => ({
    props: {
      ...args,
      leftMenuOpen: false,
      rightMenuOpen: false,
      socials: SOCIAL_MEDIA_IDS,
      email: 'example@gmail.com',
    },
    template: `
      <ang-header-shell
        style="${style}"
        ${argsToTemplate(args, { exclude: ['rightNavigationItems'] })}
        [localNavigationExpanded]="navigation.leftMenuOpen()"
        [localNavigationControls]="navigation.leftMenuId"
        [appsMenuExpanded]="navigation.rightMenuOpen()"
        [appsMenuControls]="navigation.rightMenuId"
        (localNavigationClick)="navigation.toggleLocalNavigation()"
        (appsMenuClick)="navigation.toggleAppsMenu()"
      >
        ${actions}
      </ang-header-shell>

      <ang-navigation-container
        [leftNavigationItems]="navigationItems"
        [rightNavigationItems]="rightNavigationItems"
        [email]="email"
        [socials]="socials"
        #navigation
      >
        <main angSkipLinkTarget class="content">
          Test
        </main>
      </ang-navigation-container>
    `,
    styles: [`.content { padding: 1rem; }`],
  });
}

const meta = preview.type<{ args: WithMenuItems }>().meta({
  title: 'Design System/Header Shell',
  component: HeaderShell,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=6715-15323',
    },
    layout: 'fullscreen',
    // The navigation container fills the window, so docs stories render in frames instead of the page.
    docs: { story: { inline: false, height: '25rem' } },
  },
  decorators: [
    moduleMetadata({
      imports: [
        NavigationContainer,
        HeaderShellAction,
        MatButtonModule,
        MatIconModule,
        MatTooltipModule,
        SkipLinkTarget,
      ],
    }),
  ],
  args: {
    logoSrc: 'assets/logo-placeholder.svg',
    localNavigation: true,
    localNavigationIcon: 'menu',
    navigationItems: NAVIGATION_ITEMS,
    rightNavigationItems: APP_MENU_ITEMS,
  },
  render: renderHeaderShell(),
});

export const Default = meta.story();

export const WithHelp = meta.story({
  args: {
    helpLink: '/docs/header-shell',
  },
});

export const WithHelpAndCustomHeaderActions = meta.story({
  args: {
    helpLink: '/docs/header-shell',
  },
  render: renderHeaderShell(HEADER_ACTIONS),
});

/**
 * Below the medium breakpoint (60em), the header hides its navigation links and shows a menu button that opens them in the local navigation
 * drawer.
 */
export const SmallScreen = meta.story({
  globals: {
    viewport: { value: 'mobile1', isRotated: false },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Local navigation' }));
  },
});

/**
 * Recolor the bar with header shell tokens, for example
 * `@include labs.header-shell-overrides((container-color: ..., label-color: ..., icon-button-color: ...))`.
 * Every bar color comes from a token: the icon buttons' icons, hover, and press colors (`icon-button-color`), the
 * divider (`divider-color`), every navigation link (`label-color` and `underline-color`), and focus outlines
 * (`focus-outline-color`). `icon-color` and the `menu-*` tokens color the drawers. Switch themes to check that the
 * bar looks the same in light and dark.
 */
export const CustomColors = meta.story({
  args: {
    helpLink: '/docs/header-shell',
  },
  render: renderHeaderShell(HEADER_ACTIONS, CUSTOM_BAR_COLORS),
});

export const Localized = meta.story({
  decorators: [
    applicationConfig({
      providers: [
        provideDesignSystemMessages({
          headerShell: {
            logoLabel: 'Zur Startseite',
            logoTooltip: 'Startseite',
            localNavigationLabel: 'Lokale Navigation',
            expandLocalNavigationTooltip: 'Lokale Navigation öffnen',
            collapseLocalNavigationTooltip: 'Lokale Navigation schließen',
            appsMenuLabel: 'App-Umschalter',
            appsMenuTooltip: 'Apps',
            navigationLabel: 'Hauptnavigation',
          },
          navigationContainer: { leftMenuLabel: 'Lokale Navigation', rightMenuLabel: 'Apps' },
          navigationMenu: { socialsLabel: 'Soziale Medien', emailLabel: 'E-Mail' },
        }),
        provideSkipLinkMessages({ label: 'Zum Hauptinhalt springen' }),
      ],
    }),
  ],
});
