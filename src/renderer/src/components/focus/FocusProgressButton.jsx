import { useEffect, useState } from 'react';
import { getCurrentFocusKey, setFocus } from '@noriginmedia/norigin-spatial-navigation';

import { useBigPicture } from '../../contexts/BigPictureContext';
import useFocus from '../../hooks/useFocus';

export default function FocusProgressButton({
	type,
	onClick,
	disabled = false,
	large = false,
	focusOnBack,
	focusKey,
	children,
}) {
	const [isProgressing, setIsProgressing] = useState(false);
	const { pauseNavigation, resumeNavigation } = useBigPicture();
	const onClickWrap = async () => {
		pauseNavigation();
		console.log('Pausing');
		setIsProgressing(true);
		try {
			await onClick();
		} finally {
			resumeNavigation();
			setIsProgressing(false);
		}
	};

	const { focused, ref } = useFocus({ focusKey: focusKey, onEnterPress: onClickWrap });

	useEffect(() => {
		const handleKeyDown = (e) => {
			if (getCurrentFocusKey() === focusKey && e.key === 'Escape' && focusOnBack)
				setFocus(focusOnBack);
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [focusOnBack]);

	return (
		<button
			className={`btn btn-${type} ${large ? 'btn-lg' : ''} ${isProgressing ? 'btn-installing' : ''} focusable ${focused ? 'focused' : ''}`}
			disabled={isProgressing || disabled}
			onClick={onClickWrap}
			ref={ref}
		>
			{children}
		</button>
	);
}
