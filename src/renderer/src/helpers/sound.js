const ctx = new AudioContext();
const buffers = new Map(); // name -> Promise<AudioBuffer>

const urls = import.meta.glob('../../static/sounds/*.mp3', {
	eager: true,
	query: '?url',
	import: 'default',
});

const MIN_GAP_MS = 40;
const lastPlayed = new Map(); // name -> timestamp

const FADE_S = 0.02;
const voices = new Map(); // name -> { src, gain }

const load = (name) => {
	if (!buffers.has(name)) {
		console.log(urls);
		const url = urls[`../../static/sounds/${name}.mp3`];
		if (!url) throw new Error(`Unknown sound: ${name}`);

		buffers.set(
			name,
			fetch(url)
				.then((r) => r.arrayBuffer())
				.then((b) => ctx.decodeAudioData(b)),
		);
	}
	return buffers.get(name);
};

export async function playSound(name) {
	const now = performance.now();
	if (now - (lastPlayed.get(name) ?? -Infinity) < MIN_GAP_MS) return;
	lastPlayed.set(name, now); // set BEFORE any await, or concurrent calls all pass

	if (ctx.state === 'suspended') await ctx.resume();
	const buffer = await load(name);

	// Steal the voice: fade out the previous instance
	const prev = voices.get(name);
	if (prev) {
		const t = ctx.currentTime;
		prev.gain.gain.cancelScheduledValues(t);
		prev.gain.gain.setValueAtTime(prev.gain.gain.value, t);
		prev.gain.gain.linearRampToValueAtTime(0, t + FADE_S);
		prev.src.stop(t + FADE_S);
	}
	const src = ctx.createBufferSource();
	const gain = ctx.createGain();
	src.buffer = buffer;
	src.detune.value = (Math.random() - 0.3) * 100 + 100; // ±50 cents
	src.connect(gain).connect(ctx.destination);
	src.start();

	voices.set(name, { src, gain });
	src.onended = () => {
		if (voices.get(name)?.src === src) voices.delete(name);
	};
}
