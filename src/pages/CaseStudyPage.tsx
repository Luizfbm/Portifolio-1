import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { findCase, getCases, productPathFor, renamedSlug } from '../data/cases';
import { useUi } from '../data/ui';
import { localePath, useLocale } from '../lib/locale';
import { CaseBody } from '../components/CaseBody';
import { BackLink } from '../components/BackLink';
import { iconeDoLink } from '../lib/icones';
import { SiteHeader } from '../components/SiteHeader';
import { SweepLink } from '../components/SweepLink';

export default function CaseStudyPage() {
  const { slug } = useParams();
  const t = useUi();
  const locale = useLocale();
  const cases = getCases(locale);
  const study = findCase(slug, locale);

  useEffect(() => {
    if (study) document.title = `${study.name} · Luiz Filipe Miranda`;
  }, [study]);

  const moved = productPathFor(slug);
  if (moved) return <Navigate to={localePath(locale, moved)} replace />;
  const renamed = renamedSlug(slug);
  if (renamed) return <Navigate to={localePath(locale, `/cases/${renamed}`)} replace />;
  if (!study) return <Navigate to={localePath(locale, '/')} replace />;

  const index = cases.findIndex((item) => item.slug === study.slug);
  const next = cases[(index + 1) % cases.length];

  return (
    <>
      <SiteHeader />
      <main className="case" data-sala={study.slug} id="conteudo">
        <header className="case__head">
          <div className="shell">
            <BackLink to={localePath(locale, '/#cases')}>{t.caseBack}</BackLink>
            <p className="case__context meta">{study.context}</p>
            <h1 className="case__title">{study.headline}</h1>
            <p className="case__summary">{study.summary}</p>
            <ul className="case__links">
              {study.links.map((link) => (
                <li key={link.href}>
                  <SweepLink href={link.href} icon={iconeDoLink(link.href)} external>
                    {link.label}
                  </SweepLink>
                </li>
              ))}
            </ul>
          </div>
        </header>

        <div className="shell">
          <CaseBody study={study} />

          <nav className="case__next" aria-label={t.caseNextLabel}>
            <Link to={localePath(locale, `/cases/${next.slug}`)}>
              <span className="meta">{t.caseNext}</span>
              <span className="case__next-name varre varre--nav">{next.name}</span>
            </Link>
            <BackLink to={localePath(locale, '/#cases')}>{t.caseBack}</BackLink>
          </nav>
        </div>
      </main>
    </>
  );
}
