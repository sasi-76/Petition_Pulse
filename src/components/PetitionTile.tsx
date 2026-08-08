"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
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
    <article className={`bg-surface rounded-xl overflow-hidden shadow-[0px_4px_20px_rgba(46,91,255,0.08)] hover:shadow-[0px_8px_30px_rgba(46,91,255,0.15)] hover:-translate-y-[2px] transition-all duration-300 flex flex-col border border-outline-variant/20 fade-in-up ${staggerClass}`}>
      {/* Top Image Container */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <Image
          src={imgSrc}
          alt={title}
          fill
          priority={staggerIndex <= 3}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setImgSrc(getTopicImage(title, id))}
        />

        {/* Top Left: Category Badge */}
        <div className="absolute top-3 left-3 bg-surface/90 backdrop-blur-md text-primary px-2.5 py-1 rounded-full shadow-sm text-xs font-semibold">
          {category}
        </div>

        {/* Top Right: Heart / Like Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onToggleLike?.(id);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md shadow-md transition-all cursor-pointer z-10 ${
            isLiked
              ? 'bg-rose-500 text-white scale-105'
              : 'bg-white/90 hover:bg-white text-slate-600 hover:text-rose-500'
          }`}
          title={isLiked ? 'Unlike petition' : 'Like petition'}
        >
          <svg
            className="w-4 h-4 transition-transform active:scale-125"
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
        </button>

        {/* Closing Soon Tag */}
        {isClosingSoon && daysLeft !== null && (
          <div className="absolute bottom-3 left-3 bg-tertiary text-on-tertiary px-2.5 py-1 rounded shadow-sm flex items-center gap-1 text-xs font-bold">
            <span className="material-symbols-outlined text-[14px]">timer</span>
            {daysLeft === 1 ? 'Closes tomorrow' : `Closing Soon (${daysLeft}d)`}
          </div>
        )}
      </div>

      {/* Card Content Body */}
      <div className="p-4 flex flex-col flex-1 gap-4">
        <div>
          <h2 className="text-base font-bold text-on-surface line-clamp-2 leading-tight mb-2">
            {title}
          </h2>
          <p className="text-xs text-on-surface-variant line-clamp-3 leading-relaxed">
            {descText}
          </p>
        </div>

        <div className="mt-auto space-y-4">
          {/* Growth velocity & Sparkline chart */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 bg-secondary-container/20 px-2.5 py-1 rounded text-secondary text-xs font-medium">
              <div className="w-2 h-2 rounded-full bg-secondary pulse-dot" />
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
              <span className="text-primary font-bold">
                {latest_signatures.toLocaleString()} Signed
              </span>
              <span className="text-on-surface-variant">
                Goal: {goal.toLocaleString()}
              </span>
            </div>
            <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-secondary rounded-full shimmer"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Review Petition Button */}
          <Link
            href={`/petition/${id}`}
            className="w-full bg-surface-container hover:bg-primary hover:text-on-primary text-primary border border-outline-variant/30 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2"
          >
            Review Petition
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
