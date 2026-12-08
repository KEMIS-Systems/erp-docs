import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import {
  CONTACT,
  DEFINITION,
  ECOSYSTEM,
  PRODUCT_URL,
  PUBLISHER_URL,
  UPDATED_AT,
  UPDATED_AT_LABEL,
} from '../siteInfo';
import styles from './index.module.css';

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className="hero__title">
          {siteConfig.title}
        </Heading>
        <p className="hero__subtitle">
          Gestão para empresas e centros de treinamento, do catálogo de cursos
          à emissão do certificado.
        </p>
        <div className={styles.buttons}>
          <Link className="button button--secondary button--lg" to="/docs/intro">
            Ver o manual
          </Link>
          <Link className="button button--secondary button--lg" to="/api">
            Ver a API
          </Link>
          <Link className="button button--secondary button--lg" to="/mcp">
            Conectar sua IA (MCP)
          </Link>
        </div>
      </div>
    </header>
  );
}

function HomepageAbout() {
  return (
    <section className={styles.about} aria-labelledby="sobre-titulo">
      <div className="container">
        <Heading as="h2" id="sobre-titulo">
          O que é o Pedagogo
        </Heading>
        <p className={styles.definition}>{DEFINITION}</p>
        <p className={styles.meta}>
          Atualizado em <time dateTime={UPDATED_AT}>{UPDATED_AT_LABEL}</time>.
          Conheça o produto em <a href={PRODUCT_URL}>pedagogo.app</a>.
        </p>
        <Heading as="h3">Ecossistema KEMIS</Heading>
        <p>
          O Pedagogo é um produto da <a href={PUBLISHER_URL}>KEMIS</a>.
        </p>
        <ul className={styles.ecosystem}>
          {ECOSYSTEM.map(([name, url]) => (
            <li key={name}>
              <a href={url}>{name}</a>
            </li>
          ))}
        </ul>
        <p className={styles.meta}>
          Contato: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> ·{' '}
          <a href={CONTACT.whatsappUrl}>WhatsApp {CONTACT.whatsappLabel}</a>
        </p>
      </div>
    </section>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout
      title="Documentação"
      description="Manual do Pedagogo: como usar cada módulo e cada página do sistema, a API e a conexão com assistentes de IA pelo MCP.">
      <HomepageHeader />
      <main>
        <HomepageAbout />
      </main>
    </Layout>
  );
}
