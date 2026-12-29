import { useEffect, useState } from 'react';
import { useUi } from '../data/ui';
import { localePath, useLocale } from '../lib/locale';
import { LocaleSwitch } from './LocaleSwitch';

/** O mesmo menu da home, nas páginas de dentro. Os links saem deste app: a home é outra página. */
export function SiteHeader() {
  const t = useUi();
  const locale = useLocale();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-aberto', open);
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('menu-aberto');
    };
  }, [open]);

  const items = [
    ['experiencia', t.nav.experiencia],
    ['cases', t.nav.cases],
    ['stack', t.nav.stack],
    ['contato', t.nav.contato]
  ];

  return (
    <header className="bar">
      <a className="bar__name" href={localePath(locale, '/')}>
        <span className="varre varre--nav">Luiz Filipe Miranda</span>
      </a>
      <button
        className="bar__toggle"
        type="button"
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen(!open)}
      >
        {open ? t.close : 'Menu'}
      </button>
      <nav className="bar__nav" id="menu" aria-label={t.navLabel} onClick={() => setOpen(false)}>
        {items.map(([id, label]) => (
          <a key={id} className="varre varre--nav" href={localePath(locale, `/#${id}`)}>
            {label}
          </a>
        ))}
        <LocaleSwitch />
      </nav>
    </header>
  );
}
