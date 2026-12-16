import { useEffect, useState } from 'react';

const useProgress = (duration = 3000, running = true) => {
	const [progress, setProgress] = useState(0);

	useEffect(() => {
		if (!running) {
			setProgress(0);
			return;
		}

		const start = performance.now();
		let frameId;

		const tick = (now) => {
			const elapsed = (now - start) % duration;
			setProgress((elapsed / duration) * 100);
			frameId = requestAnimationFrame(tick);
		};

		frameId = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frameId);
	}, [duration, running]);

	return progress;
};
export default useProgress;
