// Prakiraan cuaca BMKG untuk Makassar (Maccini Parang). Tidak mengirim data pengguna.
const SRC = 'https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=73.71.03.1011';
let cache = null, at = 0;
module.exports = async (req, res) => {
  try {
    if (!cache || Date.now() - at > 18e5) {
      const r = await fetch(SRC, { signal: AbortSignal.timeout(7000) });
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      cache = j.data[0].cuaca.flat().map(x => ({ w: x.local_datetime, t: x.t, d: x.weather_desc }));
      at = Date.now();
    }
    // Ambil jadwal prakiraan yang paling dekat dengan jam sekarang (WITA).
    const gap = x => Math.abs(new Date(x.w.replace(' ', 'T') + '+08:00') - Date.now());
    const c = cache.reduce((a, b) => gap(b) < gap(a) ? b : a);
    if (gap(c) > 108e5) throw new Error('usang');
    res.status(200).json({ t: c.t, d: c.d });
  } catch (e) {
    res.status(502).json({ error: 'Cuaca tidak tersedia' });
  }
};
