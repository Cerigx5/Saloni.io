import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SITE, assetUrl } from '../data/portfolio';
import { PillButton, RollText } from './Common';

interface NavProps {
  motionOff: boolean;
  onToggleMotion: () => void;
  subpage?: boolean;
}

export const useSectionNavigator = (onComplete?: () => void) => {
  const location = useLocation();
  const navigate = useNavigate();

  return (targetId: string, routePath?: string) => {
    onComplete?.();
    if (routePath) {
      navigate(routePath);
      window.scrollTo({ top: 0 });
      return;
    }

    const scrollToEl = () => {
      const el = document.getElementById(targetId);
      if (el) {
        const lenis = (window as unknown as { __lenis?: { scrollTo: (el: HTMLElement, opts?: object) => void } }).__lenis;
        if (lenis) {
          lenis.scrollTo(el, { duration: 1.1 });
        } else {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(scrollToEl, 120);
    } else {
      scrollToEl();
    }
  };
};

/* --------------------------------------------------------------------------
   Top Header (.head)
   -------------------------------------------------------------------------- */
export const TopHeader: React.FC<NavProps & { menuOpen: boolean; onOpenMenu: () => void }> = ({
  motionOff,
  onToggleMotion,
  subpage = false,
  menuOpen,
  onOpenMenu,
}) => {
  const go = useSectionNavigator();

  return (
    <header className={`head ${subpage ? 'subpage' : ''}`}>
      <button
        type="button"
        onClick={() => go('top', subpage ? '/' : undefined)}
        className="name-stack brand-sig-btn"
        aria-label={`${SITE.name} — Home`}
      >
        <img src={assetUrl('/images/saloni-signature.png')} alt="Saloni" className="brand-sig" />
      </button>

      <nav className="head-nav" aria-label="Primary navigation">
        <button type="button" onClick={() => go('about')}>
          <RollText text="ABOUT" />
        </button>
        <button type="button" onClick={() => go('skills')}>
          <RollText text="SKILLS" />
        </button>
        <button type="button" onClick={() => go('experience')}>
          <RollText text="EXPERIENCE" />
        </button>
        <button type="button" onClick={() => go('work')}>
          <RollText text="PROJECTS" />
        </button>
        <button type="button" onClick={() => go('contact')}>
          <RollText text="CONTACT" />
        </button>
        <button
          id="navMotion"
          type="button"
          className="motion-btn"
          aria-pressed={!motionOff}
          onClick={onToggleMotion}
          title="Toggle animations and WebGL motion"
        >
          <span>MOTION</span>
          <span className="motion-track" aria-hidden="true">
            <span className="motion-knob" />
          </span>
        </button>
      </nav>

      <button
        type="button"
        className={`bars ${menuOpen ? 'x' : ''}`}
        aria-label="Open menu"
        onClick={onOpenMenu}
      >
        <span />
        <span />
      </button>
    </header>
  );
};

/* --------------------------------------------------------------------------
   Floating Frosted Glass Nav Pill (.dock)
   -------------------------------------------------------------------------- */
export const GlassDock: React.FC<{
  onOpenMenu: () => void;
  isSubpage?: boolean;
}> = ({ onOpenMenu, isSubpage = false }) => {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const go = useSectionNavigator(() => setOpen(false));

  useEffect(() => {
    const onScroll = () => {
      const threshold = isSubpage ? 140 : window.innerHeight * 0.65;
      const pastTop = window.scrollY > threshold;
      const contactEl = document.getElementById('contact');
      const nearFooter = contactEl
        ? contactEl.getBoundingClientRect().top < 140
        : false;
      setVisible(pastTop && !nearFooter);
      if (nearFooter) setOpen(false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isSubpage]);

  const handleToggle = () => {
    if (window.innerWidth <= 860) {
      onOpenMenu();
    } else {
      setOpen((prev) => !prev);
    }
  };

  return (
    <div className={`dock ${visible ? 'in' : ''} ${open ? 'open' : ''}`}>
      <div className="dock-links">
        <div className="dock-links-inner">
          <button
            type="button"
            className="dock-link"
            style={{ ['--i' as string]: 0 }}
            onClick={() => go('about')}
          >
            ABOUT
          </button>
          <button
            type="button"
            className="dock-link"
            style={{ ['--i' as string]: 1 }}
            onClick={() => go('skills')}
          >
            SKILLS
          </button>
          <button
            type="button"
            className="dock-link"
            style={{ ['--i' as string]: 2 }}
            onClick={() => go('work')}
          >
            PROJECTS
          </button>
          <button
            type="button"
            className="dock-link"
            style={{ ['--i' as string]: 3 }}
            onClick={() => go('contact')}
          >
            CONTACT
          </button>
        </div>
      </div>

      <button
        type="button"
        className="dock-toggle"
        aria-expanded={open}
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        onClick={handleToggle}
      >
        <span className="dock-label-wrap" aria-hidden="true">
          <span>MENU</span>
          <span>CLOSE</span>
        </span>
        <span className="dock-lines" aria-hidden="true">
          <span />
          <span />
        </span>
      </button>
    </div>
  );
};

/* --------------------------------------------------------------------------
   Full-Screen Menu Overlay (.menu)
   -------------------------------------------------------------------------- */
export const MenuOverlay: React.FC<{
  open: boolean;
  onClose: () => void;
  motionOff: boolean;
  onToggleMotion: () => void;
}> = ({ open, onClose, motionOff, onToggleMotion }) => {
  const go = useSectionNavigator(onClose);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const items = [
    { idx: '01', title: 'ABOUT', action: () => go('about') },
    { idx: '02', title: 'SKILLS', action: () => go('skills') },
    { idx: '03', title: 'EXPERIENCE', action: () => go('experience') },
    { idx: '04', title: 'PROJECTS', action: () => go('work') },
    { idx: '05', title: 'CONTACT', action: () => go('contact') },
  ];

  return (
    <div className={`menu ${open ? 'open' : ''}`} aria-hidden={!open}>
      <div className="menu-top">
        <img
          src={assetUrl('/images/saloni-signature.png')}
          alt="Saloni"
          className="brand-sig brand-sig-dark"
        />
        <button
          type="button"
          className="menu-close"
          aria-label="Close menu"
          onClick={onClose}
        >
          <span className="menu-close-x">
            <span />
            <span />
          </span>
        </button>
      </div>

      <nav className="menu-nav" aria-label="Full screen navigation">
        {items.map((it, i) => (
          <button
            key={it.idx}
            type="button"
            className="menu-row"
            onClick={it.action}
          >
            <span className="menu-row-inner" style={{ ['--i' as string]: i }}>
              <span className="menu-idx">{it.idx}</span>
              <span className="menu-title">{it.title}</span>
            </span>
          </button>
        ))}
      </nav>

      <div className="menu-foot">
        <div className="menu-toggles">
          <button
            type="button"
            className="motion-btn"
            aria-pressed={!motionOff}
            onClick={onToggleMotion}
          >
            <span>ANIMATIONS</span>
            <span className="motion-track" aria-hidden="true">
              <span className="motion-knob" />
            </span>
          </button>
        </div>

        <div className="menu-actions">
          <PillButton label="EMAIL" suffix="↗" href={`mailto:${SITE.email}`} />
          <PillButton label="LINKEDIN" suffix="↗" href={SITE.linkedinUrl} external />
          <PillButton label="GITHUB" suffix="↗" href={SITE.githubUrl} external />
          <PillButton label="LEETCODE" suffix="↗" href={SITE.leetcodeUrl} external />
        </div>
      </div>
    </div>
  );
};
