import type { CaseStudy } from '../data/cases';
import { useUi } from '../data/ui';
import { CELULAR, desenhos } from '../lib/arquitetura';
import { useLocale } from '../lib/locale';
import { CaseVideo } from './CaseVideo';
import { CodeViewer } from './CodeViewer';

/**
 * O corpo de um case, das leituras ao fecho. A página de case usa tudo; a do
 * produto mostra os prints em cima e pede o corpo sem eles, em "Como construí".
 */
export function CaseBody({ study, withScreens = true }: { study: CaseStudy; withScreens?: boolean }) {
  const t = useUi();
  const { largo, celular } = desenhos(study.slug, useLocale());

  return (
    <>
      <dl className="readings readings--strip">
        {study.readings.map((reading) => (
          <div key={reading.label}>
            <dt className="reading">{reading.label}</dt>
            <dd>{reading.value}</dd>
          </div>
        ))}
      </dl>

      {study.challenge ? (
        <section className="case__block" aria-labelledby="desafio-title">
          <h2 id="desafio-title">{t.caseChallenge}</h2>
          <p className="case__prose">{study.challenge.body}</p>
        </section>
      ) : null}

      <section className="case__block" aria-labelledby="historia-title">
        <h2 id="historia-title">{t.caseStory}</h2>
        <p className="case__prose">{study.story}</p>
      </section>

      {withScreens && (study.screens?.length || study.video) ? (
        <section className="case__block" aria-labelledby="produto-title">
          <h2 id="produto-title">{t.caseProduct}</h2>
          <CaseScreens study={study} />
        </section>
      ) : null}

      <section className="case__block" aria-labelledby="arquitetura-title">
        <h2 id="arquitetura-title">{t.caseArchitecture}</h2>
        <figure className="diagram">
          <picture className="desenho">
            <source media={CELULAR} srcSet={celular.src} width={celular.w} height={celular.h} />
            <img src={largo.src} width={largo.w} height={largo.h} alt={study.architecture.alt} loading="lazy" />
          </picture>
          <ol className="passos">
            {study.architecture.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <figcaption>{study.architecture.caption}</figcaption>
        </figure>
      </section>

      {study.glossary?.length ? (
        <section className="case__block" aria-labelledby="glossario-title">
          <h2 id="glossario-title">{t.caseGlossary}</h2>
          <dl className="glossary">
            {study.glossary.map((entry) => (
              <div key={entry.term}>
                <dt>{entry.term}</dt>
                <dd>{entry.body}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <section className="case__block" aria-labelledby="valor-title">
        <h2 id="valor-title">{t.casePoints}</h2>
        <ul className="points">
          {study.points.map((point) => (
            <li key={point.title}>
              <h3>{point.title}</h3>
              <p>{point.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="case__block" aria-labelledby="codigo-title">
        <h2 id="codigo-title">{t.caseCode}</h2>
        <CodeViewer tabs={study.code} />
      </section>

      <p className="case__closing">{study.closing}</p>
    </>
  );
}

/** O vídeo (quando há) e os prints do produto, com a nota de onde eles vêm. */
export function CaseScreens({ study }: { study: CaseStudy }) {
  const t = useUi();

  return (
    <>
      {study.video ? <CaseVideo key={study.video.src} {...study.video} /> : null}
      <div className="screens">
        {study.screens?.map((screen) => (
          <figure key={screen.src} className="screen">
            {screen.tira ? (
              <div className="desliza desliza--tira" tabIndex={0}>
                <img src={screen.src} alt={screen.alt} loading="lazy" />
              </div>
            ) : (
              <div className="lupa">
                <div className="lupa__tela">
                  <img src={screen.src} alt={screen.alt} loading="lazy" />
                </div>
                <button className="lupa__botao" type="button" aria-pressed="false" aria-label={t.caseZoom} />
              </div>
            )}
            <figcaption>{screen.caption}</figcaption>
          </figure>
        ))}
      </div>
      <p className="screens__note meta">{study.screensNote ?? t.caseProductNote}</p>
    </>
  );
}
