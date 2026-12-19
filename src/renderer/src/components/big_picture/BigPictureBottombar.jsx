import { useNavigate } from 'react-router-dom';
import {
	doesFocusableExist,
	getCurrentFocusKey,
	setFocus,
} from '@noriginmedia/norigin-spatial-navigation';
import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation-react';
import {
	Gamepad2,
	LibraryBigIcon,
	PowerCircle,
	Settings as SettingsIcon,
	UserCircle2,
} from 'lucide-react';

import { useBigPicture } from '../../contexts/BigPictureContext';
import FocusButton from '../focus/FocusButton';
import PrismIcon from '../PrismIcon';

const BigPictureBottombar = () => {
	const carouselFocusKey = 'LIBRARY_CAROUSEL';
	const navigate = useNavigate();
	const { focused, focusKey, ref } = useFocusable({
		focusKey: 'BOTTOMBAR',
	});

	const buttonsOnArrowPress = (direction) => {
		if (direction === 'down') {
			return false;
		}
		if (direction === 'up') {
			console.log({
				exists: doesFocusableExist(carouselFocusKey),
				before: getCurrentFocusKey(),
			});
			setFocus(carouselFocusKey);
			console.log('after', getCurrentFocusKey());
			return false;
		}
		return true;
	};

	const leftmostButtonOnArrowPress = (direction) => {
		if (direction === 'up' || direction === 'down' || direction === 'right') {
			return buttonsOnArrowPress(direction);
		}
		return false;
	};

	const rightmostButtonOnArrowPress = (direction) => {
		if (direction === 'up' || direction === 'down' || direction === 'left') {
			return buttonsOnArrowPress(direction);
		}
		return false;
	};

	const { toggle } = useBigPicture();

	return (
		<FocusContext.Provider value={focusKey}>
			<div
				className={`big-picture-library-bottombar focusable ${focused ? 'focused' : ''}`}
				ref={ref}
			>
				<FocusButton
					icon={<PrismIcon size={3.8} />}
					onArrowPress={leftmostButtonOnArrowPress}
				/>
				<FocusButton
					icon={<LibraryBigIcon size={60} />}
					onArrowPress={buttonsOnArrowPress}
					onClick={() => navigate('/library_settings')}
				/>
				<FocusButton
					icon={<Gamepad2 size={60} />}
					onArrowPress={buttonsOnArrowPress}
					onClick={() => navigate('/emulator_settings')}
				/>
				<FocusButton icon={<UserCircle2 size={60} />} onArrowPress={buttonsOnArrowPress} />
				<FocusButton
					onClick={() => navigate('/settings')}
					icon={<SettingsIcon size={60} />}
					onArrowPress={buttonsOnArrowPress}
				/>
				<FocusButton
					onClick={() => toggle()}
					onArrowPress={rightmostButtonOnArrowPress}
					icon={<PowerCircle size={60} />}
				/>
			</div>
		</FocusContext.Provider>
	);
};

export default BigPictureBottombar;
