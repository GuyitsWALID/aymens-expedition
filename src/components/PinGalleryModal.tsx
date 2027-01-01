'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Destination } from '../types/atlas';
import { CoverDeck, type CoverFlowHandle } from './ui/cover-deck';
import styles from './PinGalleryModal.module.css';

interface PinGalleryModalProps {
  destination: Destination;
  mode: 'popover' | 'sheet';
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClose: () => void;
  onOpenStory: () => void;
}

const number = (value: number) => String(value).padStart(2, '0');

export function PinGalleryModal({
  destination, mode, onMouseEnter, onMouseLeave, onClose, onOpenStory,
}: PinGalleryModalProps) {
  const deck = useRef<CoverFlowHandle>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const backdropPress = useRef(false);
  const [active, setActive] = useState(0);
  const items = useMemo(() => (destination.galleryPhotos ?? []).map((photo, index) => ({
    id: photo.id,
    imageSrc: photo.url,
    imageAlt: photo.caption,
    title: photo.caption || destination.shortName,
    subtitle: photo.locationNote || destination.region,
    number: number(index + 1),
  })), [destination]);
  const count = items.length;
  const name = destination.shortName || destination.title;
  const label = name + ' photo gallery';
  // Keep the navigation within reach even on stops with dozens of photos.
  const first = Math.max(0, Math.min(active - 3, count - 7));

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    return () => element.close();
  }, [mode]);

  useEffect(() => {
    if (mode !== 'popover') return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [mode, onClose]);

  const panel = (
    <section
      className={styles.panel}
      aria-label={label}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onFocus={onMouseEnter}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onMouseLeave?.();
      }}
    >
      <header className={styles.header}>
        <h2>{name}</h2>
        {count > 0 && <span>{number(active + 1)} / {number(count)}</span>}
        {count > 1 && (
          <>
            <button aria-label="Previous photo" onClick={() => deck.current?.prev()}><ChevronLeft /></button>
            <button aria-label="Next photo" onClick={() => deck.current?.next()}><ChevronRight /></button>
          </>
        )}
        <button aria-label="Close gallery" onClick={onClose}><X /></button>
      </header>

      {count > 0 ? (
        <CoverDeck
          ref={deck}
          items={items}
          loop
          showHint={false}
          ariaLabel={label}
          onIndexChange={setActive}
          onItemClick={onOpenStory}
          renderImage={(item, { style, priority }) => (
            <>
              <img style={style} src={item.imageSrc} alt={item.imageAlt} draggable={false}
                decoding="async" loading={priority ? 'eager' : 'lazy'}
                onError={(event) => { event.currentTarget.hidden = true; }} />
              <div className={styles.sleeve} aria-hidden>
                <span>Ethiopia</span>
                <span>{(item as typeof items[number]).number}</span>
                <span>{destination.elevation || name}</span>
              </div>
            </>
          )}
        />
      ) : <p className={styles.empty}>{destination.region}</p>}

      {count > 1 && (
        <nav className={styles.pages} aria-label="Choose a photo">
          {items.slice(first, first + 7).map((item, offset) => (
            <button key={item.id} aria-label={'Photo ' + (first + offset + 1)}
              aria-current={first + offset === active ? 'true' : undefined}
              onClick={() => deck.current?.goTo(first + offset)} />
          ))}
        </nav>
      )}
      <footer className={styles.footer}>
        <button onClick={onOpenStory}>Learn more <ArrowRight size={16} /></button>
        {items.some(item => item.imageSrc.startsWith('/gallery/')) && (
          <a href="/gallery/credits.html" target="_blank" rel="noreferrer">Photo credits</a>
        )}
      </footer>
    </section>
  );

  if (mode === 'popover') return <div className={styles.popover}>{panel}</div>;
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      className={styles.dialog}
      onCancel={onClose}
      onPointerDown={event => { backdropPress.current = event.target === event.currentTarget; }}
      onClick={event => {
        if (backdropPress.current && event.target === event.currentTarget) onClose();
      }}
    >
      {panel}
    </dialog>
  );
}
