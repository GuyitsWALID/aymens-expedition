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
      className="fixed inset-0 z-40 flex justify-end bg-[#0E2821]/35 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="archival-sheet editorial-scroll relative flex h-full w-full max-w-[540px] flex-col overflow-y-auto border-l border-[#103b32]/15 text-[#10261f] shadow-[-24px_0_64px_rgba(8,30,22,0.28)]"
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

        <div className="space-y-8 p-6 pb-12">
          {/* Editorial Hero Portrait */}
          <div className="relative overflow-hidden rounded-[1.5rem] bg-[#10261f] shadow-[0_18px_42px_rgba(8,30,22,0.18)]">
            <div className="aspect-[16/10] w-full">
              <AtlasImage
                src="/ig/bale/tulu-dimtu-4377m.jpg"
                alt="Aymen Mohammed at Tulu Dimtu, Bale Mountains"
                fallbackBg="#10261f"
                fallbackAccent="#2f6d56"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#081c15]/92 via-[#081c15]/30 to-transparent" />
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

          {/* Strictly Verified Public Metrics */}
          <div>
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
          </div>
        </div>
      </motion.aside>
    </motion.div>
  );
}
