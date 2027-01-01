'use client';

import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Coffee,
  Compass,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Send,
  Star,
  Video,
  X,
  Youtube,
} from 'lucide-react';
import { AYMEN_PROFILE, buildWhatsAppLink } from '../data/starterDestinations';
import { AtlasImage } from './AtlasImage';

interface AboutDrawerProps {
  onClose: () => void;
  onOpenTrips: () => void;
}

export function AboutDrawer({ onClose, onOpenTrips }: AboutDrawerProps) {
  const directWhatsApp = buildWhatsAppLink(
    'Selam Aymen! I just visited your Field Atlas website and would love to connect.'
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex justify-end bg-[#1D1610]/30 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="archival-sheet editorial-scroll relative flex h-full w-full max-w-[540px] flex-col overflow-y-auto border-l border-[#5A3E24]/35 text-[#22150B] shadow-[-24px_0_64px_rgba(32,21,12,0.32)]"
      >
        {/* Top Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#5A3E24]/25 bg-[#F2E4C8]/94 px-6 py-4 backdrop-blur-md">
          <span className="inline-flex items-center gap-2 font-carto text-[11px] font-bold uppercase tracking-[0.2em] text-[#9E2219]">
            <Compass className="h-3.5 w-3.5" />
            Meet Your Guide
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close About drawer"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[2px] border border-[#5A3E24]/35 bg-[#FAF2E1] text-[#22150B] transition-colors hover:bg-[#22150B] hover:text-[#FAF2E1]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-8 p-6 pb-12">
          {/* Editorial Hero Portrait */}
          <div className="relative overflow-hidden rounded-[1.75rem] bg-[#221A14] shadow-[0_18px_42px_rgba(36,24,14,0.16)]">
            <div className="aspect-[16/10] w-full">
              <AtlasImage
                src="/images/dallol-hero.jpg"
                alt="Aymen Mohammed — Ethiopia Field Atlas"
                fallbackBg="#1D1510"
                fallbackAccent="#D98A2B"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#17110C]/92 via-[#17110C]/30 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-[#FAF5EC]">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E5A03B]">
                {AYMEN_PROFILE.creatorHandle} · {AYMEN_PROFILE.companyHandle}
              </p>
              <h2 className="mt-1 font-editorial text-3xl font-medium">
                {AYMEN_PROFILE.fullName}
              </h2>
              <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#E8DFD1]">
                <MapPin className="h-3.5 w-3.5 text-[#E5A03B]" />
                {AYMEN_PROFILE.baseCity} · Nationwide Guide
              </p>
            </div>
          </div>

          {/* Grounded Bio */}
          <div className="space-y-4">
            <blockquote className="border-l-2 border-[#B84524] pl-4 font-editorial text-xl italic leading-snug text-[#261C14]">
              &ldquo;{AYMEN_PROFILE.tagline}&rdquo;
            </blockquote>

            <p className="text-[15px] leading-[1.8] text-[#4C3D2F]">
              I&apos;m <strong>Aymen Mohammed</strong> — an Addis Ababa–based Ethiopian tour guide,
              adventure storyteller, video editor, and the lead guide behind{' '}
              <strong>Ethiopian Adventure Tour and Travel</strong>.
            </p>
            <p className="text-[15px] leading-[1.8] text-[#4C3D2F]">
              Whether I&apos;m guiding travelers across the burnt-orange sulfur crust of Dallol,
              filming night monuments in Gondar, descending into Lalibela&apos;s rose volcanic rock
              churches, or walking Piassa on Day 1 of Ramadan, my mission is simple: share the real,
              living adventure of Ethiopia with warmth, local knowledge, and zero stiff agency
              distance.
            </p>
          </div>

          {/* Strictly Verified Public Metrics */}
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8E6947]">
              Verified Community &amp; Field Footprint
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {AYMEN_PROFILE.verifiedStats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#5E4934]/14 bg-[#FCF8F1] p-4 shadow-sm"
                >
                  <p className="font-editorial text-2xl font-semibold text-[#1E1610]">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-[12.5px] font-semibold text-[#4B392A]">{stat.label}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#856D56]">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Direct Channels & Social Ecosystem (Honest links, zero fabricated IG counts) */}
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8E6947]">
              Follow &amp; Connect Directly
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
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
                    className="group flex items-center justify-between gap-2 rounded-2xl border border-[#5E4934]/14 bg-[#FCF8F1] px-3.5 py-3 transition-all hover:border-[#B84524]/45 hover:bg-white"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EFE6D7] text-[#5C442E] transition-colors group-hover:bg-[#B84524] group-hover:text-white">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-semibold text-[#1F1711]">
                          {channel.label}
                        </p>
                        <p className="truncate font-mono text-[10px] text-[#7D664E]">
                          {channel.handle}
                        </p>
                      </div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#9B8168] group-hover:text-[#B84524]" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Direct Action Footer */}
          <div className="flex flex-col gap-2.5 border-t border-[#5E4934]/14 pt-6">
            <a
              href={directWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-2xl bg-[#241C16] px-5 py-3.5 text-[13.5px] font-semibold text-[#FAF5EC] transition-colors hover:bg-[#382B21]"
            >
              <MessageCircle className="h-4 w-4 text-[#E5A03B]" />
              WhatsApp Aymen ({AYMEN_PROFILE.whatsappNumberDisplay})
            </a>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTrips();
              }}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#B84524]/35 bg-[#B84524]/10 px-5 py-3 text-[13px] font-semibold text-[#963618] transition-colors hover:bg-[#B84524] hover:text-white"
            >
              <span>Explore Next Trips (Ethiopian Adventure Tour)</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.aside>
    </motion.div>
  );
}
