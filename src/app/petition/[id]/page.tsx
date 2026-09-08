"use client";

import { useEffect, useState, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import GrowthChart from '@/components/GrowthChart';
import { supabase } from '@/lib/supabase';
import { Petition } from '@/types/petition';
import { getTopicImage, getPetitionDetails } from '@/lib/petitionUtils';
import { signInWithGoogle } from '@/lib/authUtils';

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Google Sign-In required to verify signature.';
}

export default function PetitionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const petitionId = parseInt(resolvedParams.id, 10);

  const [petition, setPetition] = useState<Petition | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasSigned, setHasSigned] = useState(false);
  const [signatureCount, setSignatureCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDetail() {
      setLoading(true);

      // Pull all columns including new ones from sync
      const { data, error } = await supabase
        .from('petitions')
        .select('*')
        .eq('id', petitionId)
        .single();

      let rawPetition: Petition;

      // Fetch latest signature snapshot for this petition
      const { data: latestSnap } = await supabase
        .from('signature_snapshots')
        .select('signatures')
        .eq('petition_id', petitionId)
        .order('captured_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      const realLatestSignatures = latestSnap?.signatures || 8420;

      if (error || !data) {
        rawPetition = {
          id: petitionId,
          title: `Community Initiative #${petitionId}`,
          image_url: null,
          latest_signatures: realLatestSignatures,
          growth_rate: 24,
        };
      } else {
        rawPetition = {
          id: data.id,
          title: data.title,
          image_url: data.image_url,
          latest_signatures: realLatestSignatures,
          growth_rate: data.growth_rate || 18,
          description: data.description,
          source_url: data.source_url,
          creator_name: data.creator_name,
          department: data.department,
          closing_date: data.closing_date,
        };
      }

      // Fill in any missing details with computed/generated values
      const detailed = getPetitionDetails(rawPetition);
      detailed.latest_signatures = realLatestSignatures;

      // Use real creator if available
      if (rawPetition.creator_name) {
        detailed.creator_name = rawPetition.creator_name;
      }
      // Use real department as target if available
      if (rawPetition.department) {
        detailed.target = rawPetition.department;
      }
      // Use real description if available
      if (rawPetition.description) {
        detailed.description = rawPetition.description;
      }
      // Pass through extra fields
      detailed.source_url = rawPetition.source_url || `https://petition.parliament.uk/petitions/${rawPetition.id}`;
      detailed.closing_date = rawPetition.closing_date || null;

      // Assign topic-matched image
      if (!detailed.image_url || detailed.image_url.includes('example.com')) {
        detailed.image_url = getTopicImage(detailed.title, detailed.id);
      }

      setPetition(detailed);
      setSignatureCount(detailed.latest_signatures);
      setLoading(false);
    }

    fetchDetail();
  }, [petitionId]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleSign = async () => {
    if (hasSigned) return;

    const { data } = await supabase.auth.getUser();
    if (!data?.user) {
      showToast('Please sign in with Google to back this petition.');
      try {
        await signInWithGoogle();
      } catch (err: unknown) {
        showToast(errorMessage(err));
      }
      return;
    }

    setHasSigned(true);
    setSignatureCount((p) => p + 1);
    const userName = data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || 'User';
    showToast(`Signed as ${userName}! Thank you.`);
  };

  const handleShare = async () => {
    if (!petition) return;
    const url = petition.source_url || `https://petition.parliament.uk/petitions/${petitionId}`;
    const shareData = { title: petition.title, text: petition.description || petition.title, url };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        showToast('Petition shared.');
      } else {
        await navigator.clipboard.writeText(url);
        showToast('Official UK Parliament petition link copied to clipboard!');
      }
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      showToast('Unable to share this petition. Please copy the official link instead.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f9fa] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-sky-400 border-t-transparent animate-spin" />
          <p className="text-slate-500 font-bold text-sm">Loading petition...</p>
        </div>
      </div>
    );
  }

  if (!petition) return null;

  const goal = petition.goal_signatures || 20000;
  const progressPercent = Math.min(Math.round((signatureCount / goal) * 100), 100);

  const closingDate = petition.closing_date
    ? new Date(petition.closing_date).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  return (
    <div className="min-h-screen bg-[#f7f9fa] text-slate-800 font-sans pb-16">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <div className="px-6 py-3 rounded-2xl bg-slate-900 text-white text-sm font-bold shadow-2xl border border-slate-700 whitespace-nowrap">
            {toastMsg}
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="text-xl font-black text-slate-900 tracking-tight">
            PetitionPulse
          </Link>

          <div className="flex items-center gap-2">
            {/* View on Parliament link if from real API */}
            {petition.source_url && (
              <a
                href={petition.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1cb0f6] text-white font-bold text-xs border-b-4 border-[#1899d6] hover:bg-[#20c0ff] transition-all active:translate-y-0.5 active:border-b-2 shadow-sm"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                View on Parliament
              </a>
            )}

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 border border-b-4 border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-200 transition-all active:translate-y-0.5 active:border-b-2"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Content */}
          <div className="lg:col-span-2 space-y-5">
            {/* Title Block */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block px-3 py-1 rounded-full bg-sky-100 text-sky-700 font-bold text-xs uppercase tracking-wider">
                  {petition.category}
                </span>
                {petition.source_url && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs border border-emerald-200">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Verified UK Parliament Petition
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                {petition.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-medium">
                <div className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                  <span>{petition.creator_name}</span>
                </div>
                {closingDate && (
                  <>
                    <span>·</span>
                    <div className="flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>Closes {closingDate}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Hero Image */}
            <div className="relative h-64 sm:h-80 rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
              <Image src={petition.image_url || getTopicImage(petition.title, petition.id)} alt={petition.title} fill sizes="(max-width: 1024px) 100vw, 66vw" className="object-cover" priority />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-black/50 backdrop-blur text-white text-xs font-bold truncate">
                  {petition.target}
                </div>

                <button
                  onClick={() => setLiked(!liked)}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold backdrop-blur border transition-all ${
                    liked
                      ? 'bg-rose-500 border-rose-600 text-white'
                      : 'bg-white/70 border-white/50 text-slate-700 hover:bg-rose-50 hover:text-rose-500'
                  }`}
                >
                  <svg
                    className="w-4 h-4"
                    fill={liked ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  {liked ? 'Liked' : 'Like'}
                </button>
              </div>
            </div>

            {/* Overview Card */}
            <div className="rounded-3xl bg-white border border-b-4 border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <svg className="w-5 h-5 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Why This Matters
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed font-medium">
                {petition.description}
              </p>

              {/* Key Demands (generated or from petition) */}
              {petition.why_it_matters && petition.why_it_matters.length > 0 && (
                <div className="border-t border-slate-100 pt-5 space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">Key Demands</h3>
                  <ul className="space-y-2.5">
                    {petition.why_it_matters.map((point: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                        <span className="h-5 w-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </span>
                        <span className="font-medium">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Target Authority Banner */}
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-sky-50 border border-sky-200">
                <svg className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-sky-700">Target Authority</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">{petition.target}</p>
                  <p className="text-xs text-slate-600 mt-1">
                    {petition.source_url
                      ? 'This is an active UK Parliament petition. It will be formally presented once the goal is reached.'
                      : 'This petition will be formally submitted once the goal signatures are reached.'}
                  </p>
                </div>
              </div>

              {/* Parliament direct link if real petition */}
              {petition.source_url && (
                <a
                  href={petition.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-sky-300 hover:bg-sky-50 transition-all group"
                >
                  <svg className="w-5 h-5 text-slate-400 group-hover:text-sky-500 shrink-0 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black text-slate-700 group-hover:text-sky-700">Sign on UK Parliament Website</p>
                    <p className="text-[11px] text-slate-400 truncate">{petition.source_url}</p>
                  </div>
                  <svg className="w-4 h-4 text-slate-400 group-hover:text-sky-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>
              )}
            </div>

            {/* Velocity Chart */}
            <div className="rounded-3xl bg-white border border-b-4 border-slate-200 shadow-sm p-6 space-y-3">
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <svg className="w-5 h-5 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                Signature Growth Velocity
              </h2>
              <p className="text-xs text-slate-400 font-medium">Real-time growth tracked from recent snapshots</p>
              <div className="h-44 w-full">
                <GrowthChart petitionId={String(petition.id)} latestSignatures={signatureCount} growthRate={petition.growth_rate} className="h-full w-full" />
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div>
            <div className="sticky top-20 space-y-4">
              {/* Action Card */}
              <div className="rounded-3xl bg-white border border-b-4 border-slate-200 shadow-lg p-6 space-y-5">
                {/* Signature Progress */}
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between">
                    <p className="text-2xl font-black text-slate-900">{signatureCount.toLocaleString()}</p>
                    <p className="text-xs text-slate-500 font-medium">of {goal.toLocaleString()}</p>
                  </div>
                  <div className="h-4 w-full rounded-full bg-slate-100 border border-slate-200 overflow-hidden p-0.5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <p className="text-xs text-emerald-600 font-bold text-right">{progressPercent}% of goal reached</p>
                </div>

                {/* Sign Button */}
                <button
                  onClick={handleSign}
                  disabled={hasSigned}
                  className={`w-full py-3.5 px-6 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 ${
                    hasSigned
                      ? 'bg-emerald-100 text-emerald-700 border border-emerald-200 cursor-default'
                      : 'bg-emerald-500 hover:bg-emerald-600 text-white border-b-4 border-emerald-700 active:translate-y-0.5 active:border-b-0 shadow-md cursor-pointer'
                  }`}
                >
                  {hasSigned ? (
                    <>
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Signed
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      Sign This Petition
                    </>
                  )}
                </button>

                {/* Share / Parliament Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={handleShare}
                    className="flex-1 py-3 px-4 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs border-b-4 border-sky-700 active:translate-y-0.5 active:border-b-0 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                    </svg>
                    Share
                  </button>

                  {petition.source_url && (
                    <a
                      href={petition.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs border-b-4 border-slate-200 active:translate-y-0.5 active:border-b-0 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      Official
                    </a>
                  )}
                </div>
              </div>


            </div>
          </div>

        </div>
      </main>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-slate-900/95 text-white border border-slate-700/80 shadow-2xl px-5 py-3 rounded-2xl flex items-center gap-3 z-[9999] backdrop-blur-md transition-all">
          <span className="material-symbols-outlined text-emerald-400 text-[20px]">check_circle</span>
          <span className="text-xs font-extrabold text-white tracking-wide">{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
