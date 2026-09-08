import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const UK_PARLIAMENT_API = 'https://petition.parliament.uk/petitions.json';
const MIN_SIGNATURE_THRESHOLD = 100; // Require at least 100 signatures to enter
const MAX_SIGNATURE_THRESHOLD = 100000; // Cap at 100,000 signatures
const MAX_PETITIONS_LIMIT = 50; // Limit to top 50 active petitions

interface ParliamentPetition {
  id: number;
  attributes: {
    action: string;
    background: string;
    signature_count: number;
    state: string;
    opened_at: string;
    closing_date: string;
    creator_name: string;
    updated_at: string;
    departments: { name: string; acronym: string }[];
  };
}

async function fetchParliamentPetitions(pages = 3): Promise<ParliamentPetition[]> {
  const all: ParliamentPetition[] = [];

  for (let page = 1; page <= pages; page++) {
    const url = `${UK_PARLIAMENT_API}?state=open&page=${page}&count=25`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      next: { revalidate: 0 },
    });

    if (!res.ok) break;

    const json = await res.json();
    const petitions: ParliamentPetition[] = json?.data ?? [];
    if (!petitions.length) break;
    all.push(...petitions);
  }

  return all.sort((a, b) => b.attributes.signature_count - a.attributes.signature_count);
}

function calcGrowthRate(petition: ParliamentPetition): number {
  const { signature_count, opened_at } = petition.attributes;
  const ageHours = Math.max((Date.now() - new Date(opened_at).getTime()) / (1000 * 60 * 60), 1);
  return Math.min(Math.round((signature_count / ageHours) * 0.05), 99);
}

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: 'Missing Supabase configuration' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  // 1. Fetch petitions from UK Parliament
  let petitions: ParliamentPetition[];
  try {
    petitions = await fetchParliamentPetitions(2);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch from Parliament API' }, { status: 502 });
  }

  if (!petitions.length) {
    return NextResponse.json({ synced: 0, snapshots: 0, message: 'No petitions returned' });
  }

  // 2. Filter and map to petitions table rows (between 500 and 100k signatures, capped at top 35)
  const filteredParliamentPetitions = petitions
    .filter(
      (p) =>
        p.attributes.signature_count >= MIN_SIGNATURE_THRESHOLD &&
        p.attributes.signature_count < MAX_SIGNATURE_THRESHOLD
    )
    .slice(0, MAX_PETITIONS_LIMIT);

  const petitionRows = filteredParliamentPetitions.map((p) => ({
    id: p.id,
    title: p.attributes.action,
    image_url: null,
    description: p.attributes.background,
    latest_signatures: p.attributes.signature_count,
    growth_rate: calcGrowthRate(p),
    source_url: `https://petition.parliament.uk/petitions/${p.id}`,
    creator_name: p.attributes.creator_name,
    department: p.attributes.departments?.[0]?.name ?? null,
    closing_date: p.attributes.closing_date,
  }));

  // Automatically delete any petitions in our DB that have reached 100,000 signatures
  // 1. Identify from current Parliament feed
  const completedFromFeed = petitions
    .filter(p => p.attributes.signature_count >= 100000)
    .map(p => p.id);

  // 2. Identify from historical snapshots in our DB
  const { data: completedFromSnapshots } = await supabase
    .from('signature_snapshots')
    .select('petition_id')
    .gte('signatures', 100000);

  const completedIdsFromSnapshots = completedFromSnapshots?.map(s => s.petition_id) || [];

  // Combine and deduplicate
  const allCompletedIds = Array.from(new Set([...completedFromFeed, ...completedIdsFromSnapshots]));

  if (allCompletedIds.length > 0) {
    await supabase
      .from('petitions')
      .delete()
      .in('id', allCompletedIds);
  }

  // Purge legacy seed/mock titles from database
  await supabase
    .from('petitions')
    .delete()
    .or('title.ilike.%save the river%,title.ilike.%protect the oceans%,title.ilike.%clean the air%,title.ilike.%plant more trees%');


  // Check existing petition IDs in database to differentiate newly added petitions from updated ones
  const { data: existingDbPetitions } = await supabase
    .from('petitions')
    .select('id');

  const existingIds = new Set(existingDbPetitions?.map((p) => p.id) || []);
  const newAdded = petitionRows.filter((p) => !existingIds.has(p.id)).length;
  const updatedCount = petitionRows.filter((p) => existingIds.has(p.id)).length;

  // 3. Upsert petitions — only use columns guaranteed in the original schema
  //    (id, title, image_url). Then try to patch extended columns separately.
  let synced = 0;

  const safeRows = petitionRows.map((r) => ({
    id: r.id,
    UUID: r.id,   // same integer — maps Parliament ID to the UUID column
    title: r.title,
    image_url: r.image_url,
  }));

  const { error: safeUpsertError } = await supabase
    .from('petitions')
    .upsert(safeRows, { onConflict: 'id' });

  if (safeUpsertError) {
    console.error('Safe upsert error:', safeUpsertError.message, safeUpsertError.code);
    return NextResponse.json({
      synced: 0,
      new_added: 0,
      updated: 0,
      snapshots: 0,
      error: safeUpsertError.message,
      code: safeUpsertError.code,
    }, { status: 500 });
  }

  synced = petitionRows.length;

  // Try to patch extended columns that may or may not exist.
  // Each column is attempted in isolation — a failure is silently skipped.
  const extendedFields: Array<{ col: string; val: (r: typeof petitionRows[0]) => string | number | null }> = [
    { col: 'description',        val: (r) => r.description },
    { col: 'latest_signatures',  val: (r) => r.latest_signatures },
    { col: 'growth_rate',        val: (r) => r.growth_rate },
    { col: 'source_url',         val: (r) => r.source_url },
    { col: 'creator_name',       val: (r) => r.creator_name },
    { col: 'department',         val: (r) => r.department },
    { col: 'closing_date',       val: (r) => r.closing_date },
  ];

  for (const field of extendedFields) {
    const rows = petitionRows.map((r) => ({ id: r.id, [field.col]: field.val(r) }));
    const { error } = await supabase
      .from('petitions')
      .upsert(rows, { onConflict: 'id' });
    if (error) {
      // Column doesn't exist yet — skip silently
      console.warn(`Column '${field.col}' not in schema, skipping.`);
    }
  }

  // 4. Write signature snapshots for growth chart data
  //    One snapshot per petition per sync — timestamped now
  const capturedAt = new Date().toISOString();
  const snapshotRows = filteredParliamentPetitions.map((p) => ({
    petition_id: p.id,
    UUID: p.id, // map the Parliament ID to satisfy the not-null constraint
    signatures: p.attributes.signature_count,
    captured_at: capturedAt,
  }));

  let snapshotsSaved = 0;
  let snapshotErrors = 0;

  // Insert snapshots in batches of 20
  const BATCH_SIZE = 20;
  for (let i = 0; i < snapshotRows.length; i += BATCH_SIZE) {
    const batch = snapshotRows.slice(i, i + BATCH_SIZE);
    const { error } = await supabase.from('signature_snapshots').insert(batch);
    if (error) {
      console.error('Snapshot batch error:', error?.message);
      snapshotErrors += batch.length;
    } else {
      snapshotsSaved += batch.length;
    }
  }

  return NextResponse.json({
    synced,
    new_added: newAdded,
    updated: updatedCount,
    snapshots: snapshotsSaved,
    snapshot_errors: snapshotErrors,
    total: filteredParliamentPetitions.length,
    message: newAdded > 0
      ? `Added ${newAdded} new petitions and updated ${updatedCount} signature counts`
      : `Refreshed signature counts for ${updatedCount} petitions`,
    sample: filteredParliamentPetitions.slice(0, 3).map((p) => ({
      id: p.id,
      title: p.attributes.action,
      signatures: p.attributes.signature_count,
    })),
  });
}

