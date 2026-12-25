let ctx: AudioContext | null = null;

async function play(url: string, at: number, volume: number) {
  try {
    const data = await (await fetch(import.meta.env.BASE_URL + url.slice(1))).arrayBuffer();
    const buffer = await ctx!.decodeAudioData(data);
    const src = ctx!.createBufferSource();
    const gain = ctx!.createGain();
    gain.gain.value = volume;
    src.buffer = buffer; src.loop = url.endsWith("song.mp3");
    src.connect(gain).connect(ctx!.destination);
    src.start(Math.max(ctx!.currentTime, at));
  } catch {
    /* فایل صدا موجود نیست */
  }
}

/** باید داخل رویداد لمس صدا زده شود */
export function playOpening() {
  ctx ??= new AudioContext();
  void ctx.resume();
  const t = ctx.currentTime;
  void play("/audio/seal.wav", t + 1.4, 0.9);
  void play("/audio/flap.wav", t + 2.0, 0.7);
  void play("/audio/paper.wav", t + 3.2, 0.7);
  void play("/audio/song.mp3", t + 0.2, 0.55);
}
