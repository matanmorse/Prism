import { useEffect } from 'react';
import { setFocus } from '@noriginmedia/norigin-spatial-navigation';

import FocusButton from '../components/focus/FocusButton';
import { useBigPicture } from '../contexts/BigPictureContext';

const ErrorModal = ({ message, hideModal, stack }) => {
	const { isBigPicture } = useBigPicture();

	useEffect(() => {
		if (isBigPicture) {
			setFocus('close-err-modal');
		}
	}, [isBigPicture]);

	return (
		<div className="error-modal">
			<h2>Error from Electron</h2>
			<p>{message}</p>
			{stack && <pre>{stack}</pre>}
			<div className="modal-buttons">
				{!isBigPicture ? (
					<button className="btn-primary" onClick={hideModal}>
						Close
					</button>
				) : (
					<FocusButton focusKey="close-err-modal" type={'primary'} onClick={hideModal}>
						Close
					</FocusButton>
				)}
			</div>
		</div>
	);
};

export default ErrorModal;
