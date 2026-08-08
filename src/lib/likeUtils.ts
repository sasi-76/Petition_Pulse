export function getLikedPetitionIds(userId: string | undefined | null): number[] {
  if (!userId || typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`petitionpulse_likes_${userId}`);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    return [];
  }
}

export function toggleLikePetition(userId: string | undefined | null, petitionId: number): boolean {
  if (!userId || typeof window === 'undefined') return false;
  try {
    const key = `petitionpulse_likes_${userId}`;
    const current = getLikedPetitionIds(userId);
    const exists = current.includes(petitionId);
    let updated: number[];
    if (exists) {
      updated = current.filter((id) => id !== petitionId);
    } else {
      updated = [...current, petitionId];
    }
    localStorage.setItem(key, JSON.stringify(updated));
    return !exists;
  } catch (err) {
    return false;
  }
}

export function isPetitionLiked(userId: string | undefined | null, petitionId: number): boolean {
  if (!userId || typeof window === 'undefined') return false;
  return getLikedPetitionIds(userId).includes(petitionId);
}
