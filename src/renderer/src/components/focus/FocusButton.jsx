import { useEffect } from 'react';
import { getCurrentFocusKey, setFocus } from '@noriginmedia/norigin-spatial-navigation';

import useFocus from '../../hooks/useFocus';

const FocusButton = ({
	type,
	size = 1,
	icon = undefined,
	focusKey,
	className,
	onClick,
	large = false,
	disabled = false,
	focusable = true,
	focusOnBack = undefined,
	onArrowPress = () => true,
	children,
}) => {
	const { focused, ref } = useFocus({
		focusKey: focusKey ?? undefined,
		onEnterPress: onClick,
		focusable: focusable,
		onArrowPress: onArrowPress,
	});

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
			className={`btn btn-${type} ${className} focusable ${focused ? 'focused' : ''} ${large ? 'btn-lg' : ''}`}
			style={{ '--button-size': size, borderRadius: '8px' }}
			ref={ref}
			onClick={onClick && onClick}
			disabled={disabled}
		>
			{icon && icon}
			{children}
		</button>
	);
};

export default FocusButton;
