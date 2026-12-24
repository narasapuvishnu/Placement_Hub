// Safe, idempotent content manifest & dry-run helper for Practice, Companies, Stories, and Resources

const runDryRunImport = (items = [], existingKeys = new Set(), keyFn = (x) => x.slug || x.title) => {
  const seenInManifest = new Set();
  const toInsert = [];
  const skippedExisting = [];
  const duplicatesInManifest = [];

  for (const item of items) {
    const key = String(keyFn(item) || "").trim().toLowerCase();
    if (!key) continue;

    if (seenInManifest.has(key)) {
      duplicatesInManifest.push(key);
      continue;
    }
    seenInManifest.add(key);

    if (existingKeys.has(key)) {
      skippedExisting.push(key);
    } else {
      toInsert.push(item);
    }
  }

  return {
    total: items.length,
    wouldInsert: toInsert.length,
    wouldSkip: skippedExisting.length,
    duplicatesInManifest,
    toInsert,
  };
};

module.exports = { runDryRunImport };
