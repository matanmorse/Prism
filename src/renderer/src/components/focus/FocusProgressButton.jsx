import { useEffect, useState } from 'react';
import {
	getCurrentFocusKey,
	setFocus,
	SpatialNavigation,
} from '@noriginmedia/norigin-spatial-navigation';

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

	const onClickWrap = async () => {
		SpatialNavigation.pause();
		setIsProgressing(true);
		try {
			await onClick();
		} finally {
			SpatialNavigation.resume();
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
