// contexts/BigPictureContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';
import { SpatialNavigation } from '@noriginmedia/norigin-spatial-navigation';

const BigPictureContext = createContext(null);

export function BigPictureProvider({ children }) {
	const [isBigPicture, setIsBigPicture] = useState(true);
	const [isPaused, setIsPaused] = useState(false);
	const resumeNavigation = () => {
		console.log('Resuming Navigation');
		SpatialNavigation.resume();
		setIsPaused(false);
	};
	const pauseNavigation = () => {
		console.log('Pausing Navigation');
		SpatialNavigation.pause();
		setIsPaused(true);
	};

	const toggle = () => {
		setIsBigPicture((p) => !p);
		resumeNavigation();
	};
	useEffect(() => {
		if (isBigPicture) resumeNavigation();
		else pauseNavigation();
	}, [isBigPicture]);
	// TODO: sync to electron so main process knows (e.g. to hide titlebar)
	//   useEffect(() => {
	//     window.ipcRenderer?.invoke('set-big-picture', isBigPicture);
	//   }, [isBigPicture]);

	return (
		<BigPictureContext.Provider
			value={{ isBigPicture, isPaused, toggle, pauseNavigation, resumeNavigation }}
		>
			{children}
		</BigPictureContext.Provider>
	);
}

export const useBigPicture = () => useContext(BigPictureContext);
