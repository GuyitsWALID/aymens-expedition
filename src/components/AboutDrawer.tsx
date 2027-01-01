'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Compass,
  ExternalLink,
  Instagram,
  MapPin,
  Maximize2,
  MessageCircle,
  Send,
  Star,
  Video,
  X,
  Youtube,
} from 'lucide-react';
import {
  AYMEN_PROFILE,
  AYMEN_SMILE_GALLERY,
  buildWhatsAppLink,
  type AymenPortrait,
} from '../data/starterDestinations';
import { AtlasImage } from './AtlasImage';
import { MadeByBadge } from './MadeByBadge';

interface AboutDrawerProps {
  onClose: () => void;
  onOpenTrips: () => void;
}

function SmileTile({
  photo,
  index,
  aspectClass,
  featured = false,
  onOpen,
}: {
  photo: AymenPortrait;
  index: number;
  aspectClass: string;
  featured?: boolean;
  onOpen: (index: number) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(index)}
      aria-label={`View portrait ${index + 1}: ${photo.title} — ${photo.location}`}
      className={`group relative w-full cursor-pointer overflow-hidden rounded-2xl border border-[#103b32]/12 bg-[#10261f] text-left shadow-[0_10px_24px_rgba(8,30,22,0.1)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#103b32] ${aspectClass}`}
    >
      <img
        src={photo.url}
        alt={`${photo.title} — ${photo.location}`}
        loading="eager"
        decoding="async"
        style={{ objectPosition: photo.objectPosition ?? '50% 22%' }}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#081b14]/82 via-[#081b14]/25 to-transparent" />
      <span className="pointer-events-none absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#081b14]/55 text-white/90 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
        <Maximize2 className="h-3.5 w-3.5" />
      </span>
      <div className={`pointer-events-none absolute inset-x-0 bottom-0 ${featured ? 'p-3' : 'px-2.5 py-2'}`}>
        <p className="truncate font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#ffbd54]">
          {photo.shortLocation}
        </p>
        {featured && (
          <p className="mt-0.5 truncate font-editorial text-[14px] font-medium leading-snug text-[#f9fbf5]">
            {photo.title}
          </p>
        )}
      </div>
    </button>
  );
}

export function AboutDrawer({ onClose, onOpenTrips }: AboutDrawerProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const totalPhotos = AYMEN_SMILE_GALLERY.length;

  const stepLightbox = useCallback(
    (delta: number) => {
      setLightboxIndex((prev) =>
        prev === null ? 0 : (prev + delta + totalPhotos) % totalPhotos
      );
    },
    [totalPhotos]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxIndex !== null) {
          e.stopPropagation();
          setLightboxIndex(null);
        } else {
          onClose();
        }
      } else if (lightboxIndex !== null && e.key === 'ArrowRight') {
        stepLightbox(1);
      } else if (lightboxIndex !== null && e.key === 'ArrowLeft') {
        stepLightbox(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, onClose, stepLightbox]);

  const directWhatsApp = buildWhatsAppLink(
    'Selam Aymen! I just visited your Field Atlas website and would love to connect.'
  );

  const activePhoto =
    lightboxIndex !== null ? AYMEN_SMILE_GALLERY[lightboxIndex] : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex justify-end bg-[#0E2821]/35 backdrop-blur-[3px]"
      onClick={() => {
        if (lightboxIndex === null) onClose();
      }}
    >
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="archival-sheet editorial-scroll relative flex h-full w-full max-w-[580px] flex-col overflow-y-auto border-l border-[#103b32]/15 text-[#10261f] shadow-[-24px_0_64px_rgba(8,30,22,0.28)]"
      >
        {/* Top Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#103b32]/12 bg-[#f4f7f2]/95 px-6 py-4 backdrop-blur-md">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1e6b4d]">
            <Compass className="h-3.5 w-3.5" />
            Meet Your Guide
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close About drawer"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#103b32]/18 bg-white text-[#103b32] transition-colors hover:bg-[#103b32] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-9 p-6 pb-12">
          {/* Editorial Hero Portrait */}
          <div className="relative overflow-hidden rounded-[1.5rem] bg-[#10261f] shadow-[0_18px_42px_rgba(8,30,22,0.18)]">
            <div className="aspect-[16/10] w-full">
              <AtlasImage
                src="/ig/bale/tulu-dimtu-4377m.jpg"
                alt="Aymen Mohammed smiling arms wide at Tulu Dimtu, Bale Mountains"
                fallbackBg="#10261f"
                fallbackAccent="#2f6d56"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#081c15]/92 via-[#081c15]/28 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-[#F6FAF4]">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ffbd54]">
                {AYMEN_PROFILE.creatorHandle} · {AYMEN_PROFILE.companyHandle}
              </p>
              <h2 className="mt-1 font-editorial text-3xl font-medium">
                {AYMEN_PROFILE.fullName}
              </h2>
              <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-white/80">
                <MapPin className="h-3.5 w-3.5 text-[#ffbd54]" />
                {AYMEN_PROFILE.baseCity} · Nationwide Guide
              </p>
            </div>
          </div>

          {/* Grounded Bio */}
          <div className="space-y-4">
            <blockquote className="border-l-2 border-[#155c45] pl-4 font-editorial text-xl italic leading-snug text-[#102c24]">
              &ldquo;{AYMEN_PROFILE.tagline}&rdquo;
            </blockquote>

            <p className="text-[15px] leading-[1.8] text-[#2c453d]">
              I&apos;m <strong>Aymen Mohammed</strong> — an Addis Ababa–based Ethiopian tour guide,
              adventure storyteller, video editor, and the lead guide behind{' '}
              <strong>Ethiopian Adventure Tour and Travel</strong>.
            </p>
            <p className="text-[15px] leading-[1.8] text-[#2c453d]">
              From Dallol&apos;s sulfur flats and Lalibela&apos;s rose volcanic rock churches in the
              north to Wenchi&apos;s emerald crater, Lake Langano, the Afro-alpine ridges of Bale
              Mountains, Arba Minch&apos;s Dorze highlands, and the singing wells of Borana in the
              deep south, my mission is simple: share the real, living adventure of Ethiopia with
              warmth, local knowledge, and zero stiff agency distance.
            </p>
          </div>

          {/* Dedicated Gallery: Aymen & His Infectious Smile */}
          <section
            aria-label="Aymen and His Infectious Smile photo gallery"
            className="space-y-4 border-t border-[#103b32]/12 pt-7"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1e6b4d]">
                  Field Portraits · {totalPhotos} Moments
                </p>
                <h3 className="mt-1 font-editorial text-2xl font-medium leading-tight text-[#102c24]">
                  Aymen &amp; His Infectious Smile
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#103b32]/20 bg-white/85 px-3 py-1.5 text-[12px] font-semibold text-[#103b32] transition-colors hover:bg-[#103b32] hover:text-white"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                View all {totalPhotos}
              </button>
            </div>

            <p className="text-[14px] leading-relaxed text-[#3a554c]">
              Ask anyone who has traveled Ethiopia with Aymen what they remember first — it&apos;s
              the warmth he brings to every trail, lake crossing, coffee ceremony, and crater rim.
            </p>

            {/* Balanced Editorial Rhythm Grid (2 + 3 + 1 wide + 3 + 2 + 1 wide = 12 frames) */}
            <div className="space-y-2.5">
              {/* Row 1: Lead Portrait Duo */}
              <div className="grid grid-cols-2 gap-2.5">
                {AYMEN_SMILE_GALLERY.slice(0, 2).map((photo, offset) => (
                  <SmileTile
                    key={photo.id}
                    photo={photo}
                    index={offset}
                    aspectClass="aspect-[4/5]"
                    featured
                    onOpen={setLightboxIndex}
                  />
                ))}
              </div>

              {/* Row 2: Three-Up Portraits */}
              <div className="grid grid-cols-3 gap-2.5">
                {AYMEN_SMILE_GALLERY.slice(2, 5).map((photo, offset) => (
                  <SmileTile
                    key={photo.id}
                    photo={photo}
                    index={2 + offset}
                    aspectClass="aspect-[4/5]"
                    onOpen={setLightboxIndex}
                  />
                ))}
              </div>

              {/* Row 3: Wide Coffee Ceremony Spread */}
              <SmileTile
                photo={AYMEN_SMILE_GALLERY[5]}
                index={5}
                aspectClass="aspect-[16/10]"
                featured
                onOpen={setLightboxIndex}
              />

              {/* Row 4: Three-Up Portraits */}
              <div className="grid grid-cols-3 gap-2.5">
                {AYMEN_SMILE_GALLERY.slice(6, 9).map((photo, offset) => (
                  <SmileTile
                    key={photo.id}
                    photo={photo}
                    index={6 + offset}
                    aspectClass="aspect-[4/5]"
                    onOpen={setLightboxIndex}
                  />
                ))}
              </div>

              {/* Row 5: Portrait Duo */}
              <div className="grid grid-cols-2 gap-2.5">
                {AYMEN_SMILE_GALLERY.slice(9, 11).map((photo, offset) => (
                  <SmileTile
                    key={photo.id}
                    photo={photo}
                    index={9 + offset}
                    aspectClass="aspect-[4/5]"
                    featured
                    onOpen={setLightboxIndex}
                  />
                ))}
              </div>

              {/* Row 6: Wide Borana El-Soda Closer */}
              <SmileTile
                photo={AYMEN_SMILE_GALLERY[11]}
                index={11}
                aspectClass="aspect-[16/9]"
                featured
                onOpen={setLightboxIndex}
              />
            </div>
          </section>

          {/* Strictly Verified Public Metrics */}
          <div className="border-t border-[#103b32]/12 pt-7">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4c665e]">
              Verified Community &amp; Field Footprint
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {AYMEN_PROFILE.verifiedStats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#103b32]/12 bg-white/80 p-4 shadow-sm"
                >
                  <p className="font-editorial text-2xl font-semibold text-[#102c24]">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-[12.5px] font-semibold text-[#1b4639]">{stat.label}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#536d65]">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Direct Channels & Social Ecosystem */}
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4c665e]">
              Follow &amp; Connect Directly
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                {
                  label: 'Instagram · Personal',
                  handle: '@aymen_survival',
                  href: AYMEN_PROFILE.links.instagramPersonal,
                  icon: Instagram,
                },
                {
                  label: 'Instagram · Tour Company',
                  handle: '@ethiopian_adventure_tour',
                  href: AYMEN_PROFILE.links.instagramCompany,
                  icon: Instagram,
                },
                {
                  label: 'TikTok · Personal',
                  handle: '@aymen_survival',
                  href: AYMEN_PROFILE.links.tiktokPersonal,
                  icon: Video,
                },
                {
                  label: 'TikTok · Tour Company',
                  handle: '@ethiopian_adventure_tour',
                  href: AYMEN_PROFILE.links.tiktokCompany,
                  icon: Video,
                },
                {
                  label: 'YouTube Shorts',
                  handle: '@aymensurvival',
                  href: AYMEN_PROFILE.links.youtube,
                  icon: Youtube,
                },
                {
                  label: 'HotSpot Ethiopia',
                  handle: '5.0★ Verified Tour Guide',
                  href: AYMEN_PROFILE.links.hotspot,
                  icon: Star,
                },
                {
                  label: 'Ye-Buna · Creator Support',
                  handle: 'Video Editing & Coffee',
                  href: AYMEN_PROFILE.links.yebuna,
                  icon: Coffee,
                },
                {
                  label: 'Telegram Channel / DM',
                  handle: '@aymensurvival',
                  href: AYMEN_PROFILE.telegramUrl,
                  icon: Send,
                },
              ].map((channel) => {
                const Icon = channel.icon;
                return (
                  <a
                    key={channel.label}
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-2 rounded-2xl border border-[#103b32]/12 bg-white/80 px-3.5 py-3 transition-all hover:border-[#155c45]/45 hover:bg-white"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e7f0e6] text-[#103b32] transition-colors group-hover:bg-[#103b32] group-hover:text-white">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-semibold text-[#102c24]">
                          {channel.label}
                        </p>
                        <p className="truncate font-mono text-[10px] text-[#536d65]">
                          {channel.handle}
                        </p>
                      </div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#5a776d] group-hover:text-[#103b32]" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Direct Action Footer */}
          <div className="flex flex-col gap-2.5 border-t border-[#103b32]/14 pt-6">
            <a
              href={directWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-2xl bg-[#103b32] px-5 py-3.5 text-[13.5px] font-semibold text-[#f9fbf5] transition-colors hover:bg-[#175245]"
            >
              <MessageCircle className="h-4 w-4 text-[#ffbd54]" />
              WhatsApp Aymen ({AYMEN_PROFILE.whatsappNumberDisplay})
            </a>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTrips();
              }}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#103b32]/25 bg-[#103b32]/8 px-5 py-3 text-[13px] font-semibold text-[#103b32] transition-colors hover:bg-[#103b32] hover:text-white"
            >
              <span>Explore Next Trips (Ethiopian Adventure Tour)</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>

            <div className="flex justify-center pt-3">
              <MadeByBadge variant="editorial" />
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Fullscreen Lightbox for Aymen's Smile Gallery */}
      <AnimatePresence>
        {activePhoto && lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex(null);
            }}
            role="dialog"
            aria-modal="true"
            aria-label={`Portrait ${lightboxIndex + 1} of ${totalPhotos}: ${activePhoto.title}`}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-between bg-[#071812]/94 p-4 backdrop-blur-lg md:p-8"
          >
            {/* Lightbox Top Bar */}
            <div
              className="flex w-full max-w-5xl items-center justify-between text-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[12px] text-[#ffbd54]">
                  {String(lightboxIndex + 1).padStart(2, '0')} / {String(totalPhotos).padStart(2, '0')}
                </span>
                <span className="text-white/35">·</span>
                <span className="text-[13px] font-medium text-white/90">
                  Aymen &amp; His Infectious Smile
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close portrait lightbox"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Active Portrait Stage */}
            <div
              className="relative my-3 flex min-h-0 flex-1 w-full max-w-4xl items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => stepLightbox(-1)}
                aria-label="Previous portrait"
                className="absolute left-1 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:bg-black/75 md:-left-14"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <motion.img
                key={activePhoto.id}
                src={activePhoto.url}
                alt={`${activePhoto.title} — ${activePhoto.location}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.24 }}
                className="max-h-[62dvh] max-w-full rounded-2xl object-contain shadow-2xl"
              />

              <button
                type="button"
                onClick={() => stepLightbox(1)}
                aria-label="Next portrait"
                className="absolute right-1 z-20 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:bg-black/75 md:-right-14"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Caption + Filmstrip */}
            <div
              className="w-full max-w-3xl space-y-3 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#ffbd54]">
                  {activePhoto.location}
                </p>
                <h4 className="mt-0.5 font-editorial text-xl font-medium text-white">
                  {activePhoto.title}
                </h4>
                <p className="mt-1 text-[13.5px] leading-relaxed text-white/80">
                  {activePhoto.caption}
                </p>
              </div>

              {/* Scrollable Thumbnail Filmstrip */}
              <div className="flex items-center justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">
                {AYMEN_SMILE_GALLERY.map((thumb, idx) => {
                  const isActive = idx === lightboxIndex;
                  return (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`Jump to portrait ${idx + 1}: ${thumb.title}`}
                      className={`h-11 w-11 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition-all ${
                        isActive
                          ? 'scale-105 border-[#ffbd54] opacity-100'
                          : 'border-white/15 opacity-55 hover:opacity-90'
                      }`}
                    >
                      <img
                        src={thumb.url}
                        alt=""
                        style={{ objectPosition: thumb.objectPosition ?? '50% 20%' }}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
