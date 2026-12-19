// hooks/useFocus.jsx
// Wrapper for norigin "useFocusable" which incorporates big picture context
// "Focused" is only true if we are in big picture mode.
import { useFocusable } from '@noriginmedia/norigin-spatial-navigation';

import { useBigPicture } from '../contexts/BigPictureContext';
import { playSound } from '../helpers/sound';

// Temporary debug until I get around to making the sound
const useSound = false;
export default function useFocus(options) {
	const { isBigPicture } = useBigPicture();

	const { onFocus, onFocusSound, ...rest } = options;

	const props = {
		...rest,
		onFocus: () => {
			if (useSound) playSound(onFocusSound ?? 'UIMove');
			onFocus?.();
		},
	};

	const result = useFocusable(props);
	return {
		...result,
		focused: isBigPicture && result.focused,
	};
}
