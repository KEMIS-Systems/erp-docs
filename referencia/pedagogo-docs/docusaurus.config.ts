import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import {PRODUCT_URL, PUBLISHER_URL, CONTACT} from './src/siteInfo';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
  title: 'Pedagogo',
  tagline: 'Manual do Pedagogo',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  // TODO: confirmar o domínio definitivo de publicação (mesmo padrão do
  // firmou-docs, "docs.<produto>.app" — não há CNAME neste repo ainda).
  url: 'https://docs.pedagogo.app',
  baseUrl: '/',

  organizationName: 'KEMIS-Systems',
  projectName: 'pedagogo-docs',

  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  i18n: {
    defaultLocale: 'pt-BR',
    locales: ['pt-BR'],
  },

  // Dados estruturados do site todo. As referências por @id apontam para as
  // mesmas entidades declaradas na landing (pedagogo.app).
  headTags: [
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': `${PUBLISHER_URL}/#organization`,
            name: 'KEMIS',
            url: PUBLISHER_URL,
            contactPoint: {
              '@type': 'ContactPoint',
              contactType: 'sales',
              email: CONTACT.email,
              telephone: '+55 22 99735-1212',
              availableLanguage: 'pt-BR',
            },
          },
          {
            '@type': 'WebSite',
            '@id': 'https://docs.pedagogo.app/#website',
            name: 'Pedagogo: manual',
            url: 'https://docs.pedagogo.app/',
            inLanguage: 'pt-BR',
            publisher: {'@id': `${PUBLISHER_URL}/#organization`},
            about: {'@id': `${PRODUCT_URL}/#software`},
          },
        ],
      }).replace(/</g, '\\u003c'),
    },
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          // Sem editUrl: o repo é privado, um link de "editar esta página"
          // levaria a maioria de quem lê o manual a um 404 de acesso.
        },
        // Sem blog: isto é um manual de produto, não um feed de posts.
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    // Instância de docs separada para a API do Pedagogo: conteúdo em
    // api-docs/, rotas em /api/..., acessada pelo link de topo "API" e
    // nunca pelo sidebar do Manual (mesmo desenho do Portal do Fornecedor
    // no manual do ERP).
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'api',
        path: 'api-docs',
        routeBasePath: 'api',
        sidebarPath: './sidebarsApi.ts',
      },
    ],
    // Instância de docs separada para o MCP (assistente de IA): conteúdo em
    // mcp-docs/, rotas em /mcp/..., acessada pelo link de topo "MCP".
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'mcp',
        path: 'mcp-docs',
        routeBasePath: 'mcp',
        sidebarPath: './sidebarsMcp.ts',
      },
    ],
  ],

  themeConfig: {
    image: 'img/logo.svg',
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Pedagogo',
      logo: {
        alt: 'Pedagogo',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'manualSidebar',
          position: 'left',
          label: 'Manual',
        },
        {
          type: 'docSidebar',
          docsPluginId: 'api',
          sidebarId: 'apiSidebar',
          position: 'left',
          label: 'API',
        },
        {
          type: 'docSidebar',
          docsPluginId: 'mcp',
          sidebarId: 'mcpSidebar',
          position: 'left',
          label: 'MCP',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentação',
          items: [
            {label: 'Manual do Pedagogo', to: '/docs/intro'},
            {label: 'API', to: '/api'},
            {label: 'MCP (assistente de IA)', to: '/mcp'},
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} KEMIS. Documentação do Pedagogo.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
