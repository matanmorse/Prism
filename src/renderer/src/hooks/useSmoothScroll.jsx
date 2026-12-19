// hooks/useSmoothScrollX.js
import { useCallback, useEffect, useRef } from 'react';

const SMOOTH_TIME_MS = 110; // smoothing when lag is small (bigger = smoother/laggier)
const MIN_SMOOTH_MS = 50; // smoothing as lag approaches maxLag (stiffer spring)
const EDGE_MARGIN_PX = 8; // safety margin so the card never touches the viewport edge

const useSmoothScrollX = (containerRef) => {
	// pos is our own float position. We never read the rounded scrollLeft back
	// while animating, or small deltas can round to zero and stall the loop.
	const s = useRef({ pos: 0, vel: 0, target: 0, maxLag: 0, last: 0, raf: null });

	const step = useCallback(
		(now) => {
			const el = containerRef.current;
			const st = s.current;
			if (!el) {
				st.raf = null;
				return;
			}
			const dt = Math.min(now - st.last, 50) / 1000; // clamp so a stalled frame doesn't jump
			st.last = now;

			// Stiffen the spring as lag approaches maxLag. Position and velocity stay
			// continuous, and steady-state lag (~speed * smoothTime) stays under maxLag.
			const headroom =
				st.maxLag > 0 ? Math.max(0, 1 - Math.abs(st.target - st.pos) / st.maxLag) : 0;
			const smoothTime = (MIN_SMOOTH_MS + (SMOOTH_TIME_MS - MIN_SMOOTH_MS) * headroom) / 1000;

			// Critically damped spring (Unity's SmoothDamp)
			const omega = 2 / smoothTime;
			const x = omega * dt;
			const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
			const change = st.pos - st.target;
			const temp = (st.vel + omega * change) * dt;
			st.vel = (st.vel - omega * temp) * decay;
			st.pos = st.target + (change + temp) * decay;

			// Safety net only. With the stiffening above this should rarely engage;
			// when it does, the card is at the edge of the viewport.
			const lag = st.target - st.pos;
			if (Math.abs(lag) > st.maxLag) {
				// console.count('clamp engaged'); // uncomment to verify
				st.pos = st.target - Math.sign(lag) * st.maxLag;
			}

			if (Math.abs(st.target - st.pos) < 0.5 && Math.abs(st.vel) < 5) {
				st.pos = st.target;
				st.vel = 0;
				el.scrollLeft = st.pos;
				st.raf = null;
				return;
			}

			el.scrollLeft = st.pos;
			st.raf = requestAnimationFrame(step);
		},
		[containerRef],
	);

	const scrollToCard = useCallback(
		(card) => {
			const el = containerRef.current;
			if (!card || !el) return;
			const st = s.current;

			// Card center in content coordinates. Independent of any in-flight
			// animation because the current scrollLeft is added back in.
			const c = el.getBoundingClientRect();
			const r = card.getBoundingClientRect();
			const cardCenter = el.scrollLeft + (r.left - c.left) + r.width / 2;

			const maxScroll = el.scrollWidth - el.clientWidth;
			st.target = Math.min(Math.max(cardCenter - el.clientWidth / 2, 0), maxScroll);

			// The card stays fully visible while its center is within this distance
			// of the viewport center.
			st.maxLag = Math.max(0, (el.clientWidth - r.width) / 2 - EDGE_MARGIN_PX);

			if (st.raf === null) {
				st.vel = 0;
				st.pos = el.scrollLeft; // resync in case something else scrolled
				st.last = performance.now();
				st.raf = requestAnimationFrame(step);
			}
		},
		[containerRef, step],
	);

	useEffect(() => () => cancelAnimationFrame(s.current.raf), []);

	return scrollToCard;
};

export default useSmoothScrollX;
