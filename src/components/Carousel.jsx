import { useState, useRef, useEffect, useCallback } from 'react';
import RuckusLabsLogo from '../images/carousel/ruckus-labs.svg';
import TraceLogo from '../images/carousel/trace.svg';
import SomaticLogo from '../images/carousel/somatic.svg';
import LimenIcon from '../images/carousel/limen-icon.png';
import LimenLogo from '../images/carousel/limen.svg';
import LimenHero from '../images/carousel/limen-hero.jpg';
import VeryCoolWeekly from '../images/carousel/verycoolweekly.svg';


// Card types:
//   type: 'full-bleed'  — centered image/svg, no text. props: image, href?, bg?
//   type: 'standard'    — hero image top half + text below. props: heroImage, title, description, href?, bg?
//
// Shared props:
//   href  — optional. omit to render a non-clickable div instead of a link
//   bg    — optional css color for the card background (e.g. '#fff', '#0e0e0d', 'var(--bg-subtle)')
//           omit to use var(--bg-elev), which adapts automatically to dark/light mode
const CARDS = [
  {
    type: 'full-bleed',
    title: 'Ruckus Labs',
    href: 'https://www.ruckuslabs.co',
    image: RuckusLabsLogo,
  },
  {
    type: 'full-bleed',
    title: 'Somatic',
    image: SomaticLogo,
    href: 'https://www.ruckuslabs.co/somatic',
    bg: '#ffffff',
  },
  {
    type: 'full-bleed',
    title: 'Limen',
    href: 'https://ruckuslabs.co/limen/',
    image: LimenLogo,
    icon: LimenIcon,
    bg: 'radial-gradient(#00223324 0.65px, transparent 0.9px) 0 0 / 9px 9px, linear-gradient(#ddff55, #c0d6ea)',
    preview: {
      image: LimenHero,
      alt: 'Limen on iPad, MacBook, and iPhone',
      byline: 'Remote desktop for iPhone, iPad, Mac, Apple TV, and Apple Vision Pro.',
      project: 'https://ruckuslabs.co/work/limen/',
    },
  },
  {
    type: 'full-bleed',
    title: 'Trace',
    href: 'https://www.ruckuslabs.co/trace',
    image: TraceLogo,
    bg: '#fff',
  },
  {
    type: 'full-bleed',
    title: 'Very Cool Weekly',
    href: 'https://damianmakki.github.io/verycoolweekly/',
    image: VeryCoolWeekly,
  },
];

function ProjectPreview({ card, onClose }) {
  const dialog = useRef(null);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="project-preview"
      aria-labelledby="preview-title"
      aria-describedby="preview-byline"
      onClose={onClose}
      onClick={event => {
        if (event.target === dialog.current) dialog.current.close();
      }}
    >
      <div>
        <button className="preview-close" type="button" aria-label="Close preview" onClick={() => dialog.current.close()}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <img src={card.preview.image} alt={card.preview.alt} width="1800" height="980" />
        <div className="preview-body">
          <h2 id="preview-title">{card.title}</h2>
          <p id="preview-byline">{card.preview.byline}</p>
          <div className="preview-actions">
            <a href={card.href}>Visit {card.title} <span aria-hidden="true">↗</span></a>
            <a href={card.preview.project}>View project <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default function Carousel() {
  const [index, setIndex] = useState(0);
  const [perView, setPerView] = useState(2);
  const [preview, setPreview] = useState(null);
  const trackRef = useRef(null);

  const pages = Math.max(1, CARDS.length - perView + 1);

  const layout = useCallback(() => {
    const track = trackRef.current;
    const card = track?.firstElementChild;
    if (!card) return;
    const width = card.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).columnGap);
    const visible = width * 2 + gap <= track.clientWidth ? 2 : 1;
    setPerView(visible);
    setIndex(i => Math.min(i, CARDS.length - visible));
    track.style.setProperty('--slide-step', `${width + gap}px`);
  }, []);

  useEffect(() => {
    layout();
    window.addEventListener('resize', layout);
    return () => window.removeEventListener('resize', layout);
  }, [layout]);

  const go = (i) => setIndex(Math.max(0, Math.min(i, pages - 1)));

  const dragStartX = useRef(null);
  const didSwipe = useRef(false);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
  };

  const onPointerDown = (e) => {
    dragStartX.current = e.clientX;
    didSwipe.current = false;
  };
  const onPointerUp = (e) => {
    if (dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(delta) > 50) {
      didSwipe.current = true;
      go(delta > 0 ? index - 1 : index + 1);
    }
  };
  const onPointerCancel = () => { dragStartX.current = null; };
  const onClickCapture = (e) => {
    if (didSwipe.current) {
      e.preventDefault();
      e.stopPropagation();
      didSwipe.current = false;
    }
  };

  return (
    <section className="block">
      <div className="featured-head">
        <h2 className="section">Featured</h2>
        <div className="car-controls">
          <button onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <button onClick={() => go(index + 1)} disabled={index >= pages - 1} aria-label="Next">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      </div>

      <div
        className="carousel"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClickCapture={onClickCapture}
        onKeyDown={onKeyDown}
        tabIndex={0}
        role="region"
        aria-label="Featured projects"
      >
        <div className="carousel-track" ref={trackRef} style={{ transform: `translateX(calc(${-index} * var(--slide-step)))` }}>
          {CARDS.map(card => {
            const Tag = card.href ? 'a' : 'div';
            return (
              <Tag
                key={card.title}
                className={`card card-${card.type}`}
                href={card.href}
                aria-haspopup={card.preview ? 'dialog' : undefined}
                onClick={card.preview ? event => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  setPreview(card);
                } : undefined}
              >
                <div className="card-media">
                  {card.type === 'full-bleed' && (
                    <div className="full-bleed-container" style={{ background: card.bg || 'var(--bg-elev)' }}>
                      {card.icon && <img src={card.icon} alt="" className="card-app-icon" draggable="false" />}
                      <img src={card.image} alt={card.title} className="full-bleed-image" draggable="false" />
                      {card.preview && <span className="preview-hint" aria-hidden="true">+</span>}
                    </div>
                  )}
                  {card.type === 'standard' && (
                    <img src={card.heroImage} alt={card.title} className="hero-image" draggable="false" />
                  )}
                </div>
                {card.type === 'standard' && (
                  <div className="card-body">
                    <span className="card-title">{card.title}</span>
                    <p className="card-desc">{card.description}</p>
                  </div>
                )}
              </Tag>
            );
          })}
        </div>
      </div>

      <div className="carousel-dots">
        {Array.from({ length: pages }).map((_, i) => (
          <button
            key={i}
            className={'dot' + (i === index ? ' active' : '')}
            onClick={() => go(i)}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
      {preview && <ProjectPreview card={preview} onClose={() => setPreview(null)} />}
    </section>
  );
}
