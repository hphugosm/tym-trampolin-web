// Retired implementation. No web entry points, sheet writes or deletion API.
// The private aggregation helper is for the archival format only. It accepts
// an in-memory array without a header row. Its results can contain personal data.
function safeJsonParse_(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    return null;
  }
}

function summarizeArchivedRows_(rows) {
  const byEvent = {};
  const byMetric = {};
  const dashboardMetrics = {};
  const byUserListenSeconds = {};
  const byTrackListenSeconds = {};
  const byHourListenSeconds = {};
  const byUserTrackSeconds = {};
  const byUserHourListenSeconds = {};
  const dinoBestByUser = {};
  let fullAlbumCompletions = 0;

  rows.forEach((r) => {
    const ts = String(r[0] || "");
    const eventName = String(r[2] || "");
    const metric = String(r[3] || "");
    const value = Number(r[4] || 0);
    const user = String(r[10] || "") || "host";
    const meta = safeJsonParse_(String(r[11] || "")) || {};

    byEvent[eventName] = (byEvent[eventName] || 0) + 1;
    if (metric) byMetric[metric] = (byMetric[metric] || 0) + value;

    // Canonical counters for admin dashboard: only metric_hit events are counted.
    if (eventName === "metric_hit" && metric) {
      dashboardMetrics[metric] = (dashboardMetrics[metric] || 0) + value;
    }

    if (eventName === "album_track_listen_session") {
      byUserListenSeconds[user] = (byUserListenSeconds[user] || 0) + value;

      const trackTitle = String(meta.trackTitle || "").trim() ||
        (Number.isFinite(Number(meta.trackIndex)) ? `Track ${Number(meta.trackIndex) + 1}` : "Unknown Track");
      byTrackListenSeconds[trackTitle] = (byTrackListenSeconds[trackTitle] || 0) + value;

      const date = new Date(ts);
      const hour = Number.isFinite(date.getTime()) ? String(date.getHours()) : "-1";
      byHourListenSeconds[hour] = (byHourListenSeconds[hour] || 0) + value;

      if (!byUserTrackSeconds[user]) byUserTrackSeconds[user] = {};
      if (!byUserHourListenSeconds[user]) byUserHourListenSeconds[user] = {};
      byUserTrackSeconds[user][trackTitle] = (byUserTrackSeconds[user][trackTitle] || 0) + value;
      byUserHourListenSeconds[user][hour] = (byUserHourListenSeconds[user][hour] || 0) + value;
    }
    if (eventName === "album_full_play_completed") {
      fullAlbumCompletions += 1;
    }

    if (eventName === "dino_leaderboard_pb") {
      const score = Number(meta.score || value || 0);
      if (score > 0) {
        const key = String(meta.emailHash || user || "anonymous").toLowerCase();
        const current = dinoBestByUser[key];
        const candidate = {
          name: String(meta.name || user || "Neznamy hrac"),
          best: score,
          updatedAt: ts || new Date().toISOString()
        };
        if (!current || score > Number(current.best || 0)) {
          dinoBestByUser[key] = candidate;
        }
      }
    }
  });

  const dinoLeaderboard = Object.keys(dinoBestByUser)
    .map((k) => dinoBestByUser[k])
    .sort((a, b) => Number(b.best || 0) - Number(a.best || 0))
    .slice(0, 50);

  return {
    ok: true,
    rows: rows.length,
    byEvent,
    byMetric,
    dashboardMetrics,
    byUserListenSeconds,
    byTrackListenSeconds,
    byHourListenSeconds,
    byUserTrackSeconds,
    byUserHourListenSeconds,
    fullAlbumCompletions,
    dinoLeaderboard,
    generatedAt: new Date().toISOString()
  };
}
