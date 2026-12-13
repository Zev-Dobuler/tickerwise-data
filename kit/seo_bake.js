/* ExecuteWixAPI code (siteId b6de04ad-cf74-4ee9-98da-b29f1349e46e, hasMutations true) that uploads the baked Google stock pages.
   Call it with attachments: [{ download_url: "https://raw.githubusercontent.com/Zev-Dobuler/tickerwise-data/<commit>/seo/pages.zip",
   file_id: "pages.zip", file_name: "pages.zip", mime_type: "application/zip" }] after kit/seo.py has rebuilt and pushed seo/pages.zip.
   Use the commit hash, not main, so a cached copy is never sent. Robots (noindex until go-live) is set by seo.py (TW_INDEX=1). */
async () => {
  const zip = files.find(f => /pages\.zip$/.test(f.path));
  if (!zip) return { ok: false, error: "pages.zip attachment missing" };
  const entries = await wix.unzip(zip.content);
  const pages = entries.filter(e => /^stocks\/[a-z0-9.\-]+\.html$/.test(e.path)).map(e => ({ path: e.path, content: e.text() }));
  const res = await wix.headless.files.patch({ siteId: siteId, files: pages });
  return { ok: true, sent: pages.length, added: (res.added || []).length, replaced: (res.replaced || []).length, unchanged: (res.unchanged || []).length, skipped: (res.skipped || []).length, warning: res.warning || null };
}
