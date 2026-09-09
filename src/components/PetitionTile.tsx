"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import GrowthChart from '@/components/GrowthChart';
import { Petition } from '@/types/petition';
import { getTopicImage, getCategoryFromTitle } from '@/lib/petitionUtils';

/** Returns days until closing, or null if no closing date */
function daysUntilClose(closingDate?: string | null): number | null {
  if (!closingDate) return null;
  const diff = new Date(closingDate).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export default function PetitionTile({
  petition,
  staggerIndex = 1,
  isLiked = false,
  onToggleLike,
}: {
  petition: Petition;
  staggerIndex?: number;
  isLiked?: boolean;
  onToggleLike?: (id: number) => void;
}) {
  const { id, title, image_url, latest_signatures, growth_rate, closing_date, description } = petition;

  const initialImg =
    image_url && !image_url.includes("example.com") && image_url.startsWith("http")
      ? image_url
      : getTopicImage(title, id);

  const [imgSrc, setImgSrc] = useState<string>(initialImg);

  const goal = Math.max(Math.ceil((latest_signatures * 1.35) / 1000) * 1000, 5000);
  const progressPercent = Math.min(Math.round((latest_signatures / goal) * 100), 100);

  const daysLeft = daysUntilClose(closing_date);
  const isClosingSoon = daysLeft !== null && daysLeft <= 30 && daysLeft > 0;

  const category = petition.category || getCategoryFromTitle(title);
  const descText =
    description ||
    `Urgent civic action required regarding "${title}". Support this rising cause to ensure policy reform and public accountability.`;

  const staggerClass =
    staggerIndex === 1
      ? "stagger-1"
      : staggerIndex === 2
      ? "stagger-2"
      : staggerIndex === 3
      ? "stagger-3"
      : "stagger-4";

  return (
    <article className={`group bg-surface rounded-xl overflow-hidden shadow-[0px_4px_20px_rgba(46,91,255,0.08)] hover:shadow-[0px_10px_35px_rgba(56,189,248,0.18)] hover:-translate-y-1.5 hover:border-sky-500/40 transition-all duration-300 flex flex-col border border-outline-variant/20 fade-in-up ${staggerClass}`}>
      {/* Top Image Container */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-800">
        <Image
          src={imgSrc}
          alt={title}
          fill
          priority={staggerIndex <= 3}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          onError={() => setImgSrc(getTopicImage(title, id))}
        />

        {/* Top Left: Category Badge */}
        <div className="absolute top-3 left-3 bg-slate-900/85 backdrop-blur-md text-sky-300 border border-sky-400/20 px-2.5 py-1 rounded-full shadow-md text-xs font-semibold group-hover:border-sky-400/50 transition-colors">
          {category}
        </div>

        {/* Top Right: Heart / Like Button */}
        <motion.button
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.82 }}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onToggleLike?.(id);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md shadow-md transition-all duration-200 cursor-pointer z-10 ${
            isLiked
              ? 'bg-rose-500 text-white shadow-rose-500/40 scale-105'
              : 'bg-slate-900/80 hover:bg-slate-900 text-slate-300 hover:text-rose-400 border border-slate-700/60'
          }`}
          title={isLiked ? 'Unlike petition' : 'Like petition'}
        >
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${isLiked ? 'scale-110' : ''}`}
            fill={isLiked ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth={2.2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </motion.button>

        {/* Closing Soon Tag */}
        {isClosingSoon && daysLeft !== null && (
          <div className="absolute bottom-3 left-3 bg-amber-500/90 backdrop-blur-md text-slate-950 px-2.5 py-1 rounded shadow-sm flex items-center gap-1 text-xs font-bold animate-pulse">
            <span aria-hidden="true" className="text-[14px]">⌛</span>
            {daysLeft === 1 ? 'Closes tomorrow' : `Closing Soon (${daysLeft}d)`}
          </div>
        )}
      </div>

      {/* Card Content Body */}
      <div className="p-4 flex flex-col flex-1 gap-4">
        <div>
          <h2 className="text-base font-bold text-on-surface line-clamp-2 leading-tight mb-2 group-hover:text-sky-300 transition-colors duration-200">
            {title}
          </h2>
          <p className="text-xs text-on-surface-variant line-clamp-3 leading-relaxed">
            {descText}
          </p>
        </div>

        <div className="mt-auto space-y-4">
          {/* Growth velocity & Sparkline chart */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 bg-cyan-950/60 border border-cyan-500/20 px-2.5 py-1 rounded text-cyan-300 text-xs font-medium">
              <div className="w-2 h-2 rounded-full bg-cyan-400 pulse-dot" />
              +{growth_rate}% / hr
            </div>

            {/* Sparkline chart component */}
            <div className="w-20 h-6">
              <GrowthChart
                petitionId={String(id)}
                latestSignatures={latest_signatures}
                growthRate={growth_rate}
                className="w-full h-full"
              />
            </div>
          </div>

          {/* Progress Bar & Signature count */}
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-sky-400 font-bold">
                {latest_signatures.toLocaleString()} Signed
              </span>
              <span className="text-slate-400">
                Goal: {goal.toLocaleString()}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden p-[1px]">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-cyan-400 rounded-full shimmer transition-all duration-1000 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Review Petition Button */}
          <Link
            href={`/petition/${id}`}
            className="group/btn w-full bg-slate-800/90 hover:bg-gradient-to-r hover:from-sky-400 hover:to-cyan-400 hover:text-slate-950 text-sky-400 hover:font-bold border border-sky-400/30 hover:border-transparent py-2 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-xs"
          >
            Review Petition
            <span aria-hidden="true" className="text-[16px] group-hover/btn:translate-x-1 transition-transform duration-200" style={{ lineHeight: 1 }}>→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
