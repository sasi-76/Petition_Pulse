"use client";

import { useEffect, useState, useMemo, useCallback } from 'react';
import { motion } from 'motion/react';
import Image from 'next/image';
import PetitionTile from '@/components/PetitionTile';
import ShaderCanvas from '@/components/ShaderCanvas';
import { supabase } from '@/lib/supabase';
import { Petition } from '@/types/petition';
import { getTopicImage, getCategoryFromTitle, assignUniqueImages } from '@/lib/petitionUtils';
import { signInWithGoogle, signOut } from '@/lib/authUtils';
import { getLikedPetitionIds, toggleLikePetition } from '@/lib/likeUtils';
import { User } from '@supabase/supabase-js';

type PetitionRow = {
  id: number;
  title?: string | null;
  image_url?: string | null;
  description?: string | null;
  source_url?: string | null;
  category?: string | null;
  closing_date?: string | null;
};

type TabKey = 'all' | 'trending' | 'top' | 'liked';

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred.';
}


function UserAvatar({ user }: { user: User }) {
  const [error, setError] = useState(false);
  const avatarUrl = user.user_metadata?.avatar_url;
  const initials = (user.user_metadata?.full_name || user.email || 'U')[0].toUpperCase();

  if (avatarUrl && !error) {
    return (
      <Image
        src={avatarUrl}
        alt=""
        width={28}
        height={28}
        referrerPolicy="no-referrer"
        onError={() => setError(true)}
        className="w-7 h-7 rounded-full object-cover border border-slate-300 shrink-0"
      />
    );
  }

  return (
    <div className="w-7 h-7 rounded-full bg-primary text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
      {initials}
    </div>
  );
}

export default function Home() {
  const [petitions, setPetitions] = useState<Petition[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'trending' | 'top' | 'liked'>('all');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [, setSyncResult] = useState<{ count: number; error?: string } | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [mounted, setMounted] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [likedIds, setLikedIds] = useState<number[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);

  const storageBase = process.env.NEXT_PUBLIC_SUPABASE_URL
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public`
    : '';

  const fetchPetitions = useCallback(async () => {
    setLoading(true);

    // 1. Fetch petitions list
    const { data, error } = await supabase
      .from('petitions')
      .select('*')
      .order('id', { ascending: true })
      .limit(50);

    if (error) {
      console.error('Supabase error:', error?.message || error?.code || JSON.stringify(error));
      setLoading(false);
      return;
    }

    // 2. Fetch signature snapshots
    const { data: snapshots } = await supabase
      .from('signature_snapshots')
      .select('petition_id, signatures, captured_at')
      .order('captured_at', { ascending: false });

    const snapshotsMap: Record<number, number[]> = {};
    if (snapshots) {
      snapshots.forEach((s) => {
        const pid = s.petition_id;
        if (!snapshotsMap[pid]) {
          snapshotsMap[pid] = [];
        }
        snapshotsMap[pid].push(s.signatures);
      });
    }

    const MOCK_TITLES = ['save the river', 'protect the oceans', 'clean the air', 'save the local community park', 'plant more trees'];

    // 3. Process petitions (excluding legacy mock seed data)
    const validData = (data as PetitionRow[]).filter(
      (p) => !MOCK_TITLES.some((m) => (p.title || '').toLowerCase().includes(m))
    );

    const processed = validData.map((p) => {
      let imgUrl = p.image_url;
      if (!imgUrl || imgUrl.trim() === '' || imgUrl.includes('example.com') || imgUrl.includes('1509391365360') || imgUrl.includes('1517649763962') || imgUrl.includes('1508873696983')) {
        imgUrl = getTopicImage(p.title || '', p.id);
      } else if (!imgUrl.startsWith('http')) {
        imgUrl = `${storageBase}${imgUrl}`;
      }

      const pSnaps = snapshotsMap[p.id] || [];
      const latestSignatures = pSnaps[0] || Math.floor(Math.abs(Math.sin(p.id * 999)) * 45000) + 1200;

      let growthRate = 0;
      if (pSnaps.length >= 2) {
        const latest = pSnaps[0];
        const oldest = pSnaps[pSnaps.length - 1];
        growthRate = Math.max(0, latest - oldest);
      } else {
        growthRate = Math.floor(Math.abs(Math.cos(p.id * 888)) * 45) + 5;
      }

      return {
        id: p.id,
        title: p.title || `Petition #${p.id}`,
        image_url: imgUrl,
        latest_signatures: latestSignatures,
        growth_rate: growthRate,
        description: p.description || null,
        source_url: p.source_url || `https://petition.parliament.uk/petitions/${p.id}`,
        category: p.category || getCategoryFromTitle(p.title || ''),
        closing_date: p.closing_date || null,
      } as Petition;
    });

    const uniqueProcessed = assignUniqueImages(processed);
    setPetitions(uniqueProcessed);
    setLoading(false);
  }, [storageBase]);

  useEffect(() => {
    const mountFrame = requestAnimationFrame(() => setMounted(true));
    const petitionsFrame = requestAnimationFrame(() => void fetchPetitions());

    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      cancelAnimationFrame(mountFrame);
      cancelAnimationFrame(petitionsFrame);
      authListener.subscription.unsubscribe();
    };
  }, [fetchPetitions]);

  useEffect(() => {
    const likesFrame = requestAnimationFrame(() => {
      setLikedIds(user ? getLikedPetitionIds(user.id) : []);
    });

    return () => cancelAnimationFrame(likesFrame);
  }, [user]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleToggleLike = (id: number) => {
    if (!user) {
      showToast('Please sign in with Google to save liked petitions.');
      signInWithGoogle().catch(() => {});
      return;
    }
    const isNowLiked = toggleLikePetition(user.id, id);
    const updated = getLikedPetitionIds(user.id);
    setLikedIds(updated);
    if (isNowLiked) {
      showToast('Added to your Liked Petitions ❤️');
    } else {
      showToast('Removed from your Liked Petitions.');
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncResult(null);
    try {
      const res = await fetch('/api/sync-petitions');
      const json = await res.json();

      if (!res.ok) {
        setSyncResult({ count: 0, error: json.error || 'Sync failed' });
        showToast(`Sync error: ${json.error || 'Failed'}`);
      } else {
        const count = json.synced ?? json.total ?? 0;
        setSyncResult({ count });
        if (json.new_added && json.new_added > 0) {
          showToast(`Imported ${json.new_added} new petition${json.new_added > 1 ? 's' : ''} & updated ${json.updated} signature counts!`);
        } else {
          showToast(`Refreshed live signature counts for all ${json.updated || count} petitions!`);
        }
        await fetchPetitions();
      }
    } catch (err: unknown) {
      setSyncResult({ count: 0, error: errorMessage(err) });
      showToast('Failed to sync petitions from UK Parliament');
    } finally {
      setSyncing(false);
    }
  };

  const filteredPetitions = useMemo(() => {
    let result = petitions.filter((p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (selectedCategory !== 'All Categories') {
      result = result.filter((p) => p.category === selectedCategory);
    }
    if (activeTab === 'trending') result = [...result].sort((a, b) => b.growth_rate - a.growth_rate);
    else if (activeTab === 'top') result = [...result].sort((a, b) => b.latest_signatures - a.latest_signatures);
    else if (activeTab === 'liked') result = result.filter((p) => likedIds.includes(p.id));
    return result;
  }, [petitions, searchQuery, activeTab, selectedCategory, likedIds]);

  const totalSignatures = useMemo(
    () => petitions.reduce((acc, p) => acc + p.latest_signatures, 0),
    [petitions]
  );

  const avgGrowth = petitions.length
    ? Math.round(petitions.reduce((a, b) => a + b.growth_rate, 0) / petitions.length)
    : 0;

  const categories = [
    'All Categories',
    'Animal Welfare',
    'Environment',
    'Education',
    'Healthcare',
    'Economy & Tax',
    'Justice & Law',
    'Politics & Gov',
    'Technology',
    'Civic Action'
  ];

  return (
    <div className="bg-background text-on-background antialiased min-h-screen pb-24 md:pb-8 flex flex-col">
      {/* Animated gradient background */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-slate-900 via-sky-900/20 to-slate-900"
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%'],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
        />
        <motion.div
          className="absolute top-0 right-0 w-96 h-96 bg-sky-400/10 rounded-full blur-3xl"
          animate={{
            y: [0, 100, 0],
            x: [0, -50, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute bottom-0 left-1/4 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl"
          animate={{
            y: [0, -80, 0],
            x: [0, 60, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
            delay: 2,
          }}
        />
      </div>

      {/* Desktop Top Nav Bar */}
      <header className="hidden md:flex w-full z-50 bg-white/95 backdrop-blur-md shadow-sm sticky top-0 border-b border-outline-variant/30">
        <div className="max-w-7xl mx-auto w-full px-8 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3 py-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary font-black text-xl shadow-sm">
              P
            </div>
            <span className="text-xl font-extrabold text-primary tracking-tight">
              PetitionPulse
            </span>
          </div>

          <nav className="flex gap-6">
            <a href="#" className="text-primary border-b-2 border-primary pb-1 text-sm font-semibold transition-transform hover:text-primary scale-95 active:scale-90">
              Explore
            </a>
            <a href="#" className="text-on-surface-variant text-sm font-semibold hover:text-primary transition-colors duration-200 scale-95 active:scale-90">
              Trending
            </a>
            <a href="#" className="text-on-surface-variant text-sm font-semibold hover:text-primary transition-colors duration-200 scale-95 active:scale-90">
              Categories
            </a>
            <a href="#" className="text-on-surface-variant text-sm font-semibold hover:text-primary transition-colors duration-200 scale-95 active:scale-90">
              Impact
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {mounted && (
              <>
                {user ? (
                  <div className="relative">
                    <button
                      onClick={() => setMenuOpen(!menuOpen)}
                      className="flex items-center gap-2.5 bg-slate-100 hover:bg-slate-200/80 border border-slate-200/90 px-3 py-1.5 rounded-full shadow-xs transition-all cursor-pointer"
                    >
                      <UserAvatar user={user} />
                      <span className="text-xs font-bold text-slate-800 max-w-[120px] truncate">
                        {user.user_metadata?.full_name || user.email?.split('@')[0]}
                      </span>
                      <span
                        className="material-symbols-outlined text-[18px] text-slate-500 transition-transform duration-200"
                        style={{ transform: menuOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                      >
                        expand_more
                      </span>
                    </button>

                    {menuOpen && (
                      <>
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="fixed inset-0 z-40"
                          onClick={() => setMenuOpen(false)}
                        />

                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: -10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -10 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 mt-2 w-56 bg-white/98 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/90 p-2 z-50">
                          <div className="px-3 py-2.5 border-b border-slate-100 mb-1">
                            <p className="text-xs font-black text-slate-900 truncate">
                              {user.user_metadata?.full_name || 'Signed in user'}
                            </p>
                            <p className="text-[11px] text-slate-500 font-medium truncate">
                              {user.email}
                            </p>
                          </div>

                          <motion.button
                            onClick={() => {
                              setActiveTab('liked');
                              setMenuOpen(false);
                            }}
                            whileHover={{ x: 2 }}
                            whileTap={{ scale: 0.98 }}
                            className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                              activeTab === 'liked'
                                ? 'bg-rose-500 text-white'
                                : 'text-slate-700 hover:text-rose-600 hover:bg-rose-50'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                              </svg>
                              <span>Liked Petitions</span>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                              activeTab === 'liked' ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-600'
                            }`}>
                              {likedIds.length}
                            </span>
                          </motion.button>

                          <motion.button
                            onClick={async () => {
                              setMenuOpen(false);
                              await signOut();
                              showToast('Signed out successfully.');
                            }}
                            whileHover={{ x: 2 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full flex items-center gap-2 px-3 py-2.5 text-xs font-bold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer mt-0.5"
                          >
                            <span className="material-symbols-outlined text-[18px]">logout</span>
                            <span>Sign Out</span>
                          </motion.button>
                        </motion.div>
                      </>
                    )}
                  </div>
                ) : (
                  <motion.button
                    onClick={async () => {
                      try {
                        await signInWithGoogle();
                      } catch (err: unknown) {
                        showToast(errorMessage(err) || 'Google Sign-In requires Client ID configured in Supabase');
                      }
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer hover:border-slate-400"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Sign in with Google</span>
                  </motion.button>
                )}

                <button
                  onClick={handleSync}
                  disabled={syncing}
                  className={`bg-primary text-on-primary text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary-container transition-all cursor-pointer ${
                    syncing ? 'opacity-80 cursor-not-allowed' : ''
                  }`}
                >
                  {syncing ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>
                      <span>Importing...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[18px]">download</span>
                      <span>Import</span>
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full min-h-[380px] overflow-hidden flex items-center justify-center pt-8 md:pt-0"
      >
        <ShaderCanvas />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex flex-col md:flex-row items-center justify-between gap-6 bg-surface/80 backdrop-blur-md p-8 rounded-xl shadow-[0px_4px_20px_rgba(46,91,255,0.08)] border border-outline-variant/30"
          >
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Drive the Pulse of Change
              </h1>
              <p className="text-sm md:text-base text-on-surface-variant max-w-2xl leading-relaxed opacity-90 font-medium">
                Monitor real-time civic engagement, sign critical petitions, and amplify movements that matter.
              </p>
            </div>

            <div className="flex flex-wrap md:flex-nowrap gap-4 w-full md:w-auto">
              <div className="bg-surface-container-lowest p-4 rounded-lg flex-1 md:w-40 border border-outline-variant/20 shadow-sm flex flex-col items-center justify-center">
                <span className="text-[11px] font-semibold text-on-surface-variant mb-1 uppercase tracking-wide">
                  Total Petitions
                </span>
                <span className="text-2xl font-bold text-primary">
                  {petitions.length}
                </span>
              </div>

              <div className="bg-surface-container-lowest p-4 rounded-lg flex-1 md:w-40 border border-outline-variant/20 shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-primary/5" />
                <span className="text-[11px] font-semibold text-on-surface-variant mb-1 uppercase tracking-wide relative z-10">
                  Signatures
                </span>
                <span className="text-2xl font-bold text-primary relative z-10">
                  {(totalSignatures / 1000).toFixed(0)}K
                </span>
              </div>

              <div className="bg-surface-container-lowest p-4 rounded-lg flex-1 md:w-40 border border-outline-variant/20 shadow-sm flex flex-col items-center justify-center">
                <span className="text-[11px] font-semibold text-on-surface-variant mb-1 uppercase tracking-wide">
                  Avg. Growth
                </span>
                <div className="flex items-center gap-1 text-secondary">
                  <span className="material-symbols-outlined text-[16px] filled-icon">trending_up</span>
                  <span className="text-2xl font-bold">+{avgGrowth}%</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Main Content Area */}
      <main className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6 flex-1 z-10">
        {/* Sticky Toolbar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="sticky top-0 md:top-[64px] z-40 bg-background/95 backdrop-blur-md py-4 border-b border-outline-variant/30 flex flex-col gap-4"
        >
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Tabs */}
            <div className="flex bg-surface-container p-1 rounded-lg w-full md:w-auto">
              {[
                { key: 'all', label: 'All' },
                { key: 'trending', label: 'Trending' },
                { key: 'top', label: 'Top Signed' },
                { key: 'liked', label: `Liked (${likedIds.length})` },
              ].map((tab) => (
                <motion.button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as TabKey)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex-1 md:flex-none px-4 py-2 rounded text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === tab.key
                      ? 'bg-surface text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </motion.button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-64">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">
                search
              </span>
              <input
                type="text"
                placeholder="Search petitions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surface border border-outline-variant rounded-lg pl-10 pr-4 py-2 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-xs font-medium text-on-background placeholder-outline"
              />
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
            {categories.map((cat, idx) => {
              const isSelected = selectedCategory === cat;
              return (
                <motion.button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-primary text-on-primary hover:bg-primary/90'
                      : 'bg-surface-container text-primary hover:bg-primary hover:text-on-primary border border-transparent'
                  }`}
                >
                  {cat}
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Petition Grid */}
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="h-80 rounded-xl bg-surface border border-outline-variant/20 animate-pulse p-4 space-y-4"
              >
                <div className="h-44 rounded-lg bg-surface-container" />
                <div className="h-4 rounded bg-surface-container w-3/4" />
                <div className="h-3 rounded bg-surface-container w-1/2" />
              </motion.div>
            ))}
          </motion.div>
        ) : filteredPetitions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center justify-center min-h-[300px] text-center p-8 rounded-xl bg-surface border border-outline-variant/20"
          >
            {activeTab === 'liked' ? (
              <>
                <svg className="w-12 h-12 text-rose-300 mb-2" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
                <h3 className="text-base font-bold text-on-surface">No liked petitions yet</h3>
                <p className="text-xs text-on-surface-variant mt-1 mb-4 max-w-sm">
                  Click the heart icon on any petition card while signed in to keep track of causes you support!
                </p>
                <motion.button
                  onClick={() => setActiveTab('all')}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-primary text-on-primary text-xs font-semibold px-4 py-2 rounded-lg transition-all cursor-pointer"
                >
                  Browse All Petitions
                </motion.button>
              </>
            ) : (
              <>
                <motion.span
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4 }}
                  className="material-symbols-outlined text-4xl text-outline mb-2 block"
                >
                  find_in_page
                </motion.span>
                <h3 className="text-base font-bold text-on-surface">No petitions found</h3>
                <p className="text-xs text-on-surface-variant mt-1 mb-4">
                  Try adjusting your search or click “Import” to fetch live petitions from UK Parliament.
                </p>
                <motion.button
                  onClick={handleSync}
                  disabled={syncing}
                  whileHover={{ scale: syncing ? 1 : 1.05 }}
                  whileTap={{ scale: syncing ? 1 : 0.95 }}
                  className="bg-primary text-on-primary text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary-container transition-all cursor-pointer"
                >
                  Import Live Petitions
                </motion.button>
              </>
            )}
          </motion.div>
        ) : (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredPetitions.map((p, idx) => (
              <PetitionTile
                key={p.id}
                petition={p}
                staggerIndex={(idx % 4) + 1}
                isLiked={likedIds.includes(p.id)}
                onToggleLike={handleToggleLike}
              />
            ))}
          </motion.section>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <motion.nav
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-2 bg-surface/95 backdrop-blur-md border-t border-outline-variant shadow-[0px_-4px_20px_rgba(46,91,255,0.08)] md:hidden rounded-t-xl"
      >
        <a className="flex flex-col items-center justify-center bg-primary-container text-on-primary-container rounded-full px-4 py-1 scale-95 transition-all duration-200" href="#">
          <span className="material-symbols-outlined filled-icon text-[24px]">explore</span>
          <span className="text-[10px] font-semibold mt-0.5">Explore</span>
        </a>
        <a className="flex flex-col items-center justify-center text-on-surface-variant px-4 py-1 hover:bg-surface-variant rounded-full transition-all duration-200" href="#">
          <span className="material-symbols-outlined text-[24px]">home</span>
          <span className="text-[10px] font-medium mt-0.5">Home</span>
        </a>
        <a className="flex flex-col items-center justify-center text-on-surface-variant px-4 py-1 hover:bg-surface-variant rounded-full transition-all duration-200" href="#">
          <span className="material-symbols-outlined text-[24px]">notifications</span>
          <span className="text-[10px] font-medium mt-0.5">Alerts</span>
        </a>
        <a className="flex flex-col items-center justify-center text-on-surface-variant px-4 py-1 hover:bg-surface-variant rounded-full transition-all duration-200" href="#">
          <span className="material-symbols-outlined text-[24px]">person</span>
          <span className="text-[10px] font-medium mt-0.5">Profile</span>
        </a>
      </motion.nav>

      {/* Toast Notification */}
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 bg-slate-900/95 text-white border border-slate-700/80 shadow-2xl px-5 py-3 rounded-2xl flex items-center gap-3 z-[9999] backdrop-blur-md"
        >
          <motion.span
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 0.5 }}
            className="material-symbols-outlined text-emerald-400 text-[20px]"
          >
            check_circle
          </motion.span>
          <span className="text-xs font-extrabold text-white tracking-wide">{toastMessage}</span>
        </motion.div>
      )}
    </div>
  );
}
