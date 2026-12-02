import { provideDesignSystemMessages } from '@atlasng/design-system/i18n';
import { applicationConfig, argsToTemplate, Meta, moduleMetadata, StoryObj } from '@storybook/angular';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { provideSkipLinkMessages, SkipLinkTarget } from '@atlasng/design-system/links/skip-link';
import { HeaderShell, HeaderShellAction, HeaderShellNavigationItem } from './header-shell';
import { NavigationContainer } from './navigation-container/navigation-container';

const NAVIGATION_ITEMS: HeaderShellNavigationItem[] = [
  { id: 'link-1', label: 'Link 1', link: '/link-1', icon: 'home' },
  { id: 'link-2', label: 'Link 2', link: '/link-2', icon: 'info' },
  { id: 'link-3', label: 'Link 3', link: '/link-3', icon: 'settings' },
  { id: 'link-4', label: 'External Link', link: 'http://www.example.com', icon: 'help', external: true },
];

const APP_MENU_ITEMS: HeaderShellNavigationItem[] = [
  { id: 'app-link-1', label: 'App Link 1', link: 'http://www.example.com', external: true },
  { id: 'app-link-2', label: 'App Link 2', link: 'http://www.example.com', external: true },
  { id: 'contact', label: 'Contact Us', link: 'mailto:info@example.com', external: true, divider: true },
];

const SOCIAL_MEDIA_IDS = ['linkedin', 'youtube', 'github', 'bluesky', 'instagram', 'facebook', 'x'];

interface WithMenuItems {
  rightNavigationItems?: HeaderShellNavigationItem[];
  email?: string;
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
 * Creates a story render function for the header shell and its navigation container.
 * @param actions Markup projected into the header shell's action slot.
 * @returns The story render function.
 */
function renderHeaderShell(actions = ''): Meta<HeaderShell & WithMenuItems>['render'] {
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

const meta: Meta<HeaderShell & WithMenuItems> = {
  title: 'Design System/Header Shell',
  component: HeaderShell,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/BCEJn9KCIbBJ5MzqnojKQp/AtlasNG-Components?node-id=6715-15323',
    },
    layout: 'fullscreen',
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
    logoLink: '/',
    logoSrc: 'assets/placeholder.png',
    localNavigation: true,
    localNavigationIcon: 'menu',
    navigationItems: NAVIGATION_ITEMS,
    rightNavigationItems: APP_MENU_ITEMS,
  },
  render: renderHeaderShell(),
};

export default meta;
type Story = StoryObj<HeaderShell & WithMenuItems>;

export const Default: Story = {};

export const WithHelp: Story = {
  args: {
    helpLink: '/docs/header-shell',
  },
};

export const WithHelpAndCustomHeaderActions: Story = {
  args: {
    helpLink: '/docs/header-shell',
  },
  render: renderHeaderShell(HEADER_ACTIONS),
};

export const Localized: Story = {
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
};
