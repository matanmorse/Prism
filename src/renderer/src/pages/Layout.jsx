import { useEffect } from 'react';

import { useBigPicture } from '../contexts/BigPictureContext';
import { useModal } from '../contexts/ModalContext';
import ErrorModal from '../modals/ErrorModal';
import BigPictureLayout from './BigPictureLayout';
import DesktopLayout from './DesktopLayout';

const Layout = () => {
	const { showModal, hideModal } = useModal();
	useEffect(() => {
		const handler = (event) => {
			showModal(
				<ErrorModal
					message={event.reason.message}
					hideModal={hideModal}
					stack={event.reason.stack}
				/>,
			);
		};

		window.addEventListener('unhandledrejection', handler);
		return () => window.removeEventListener('unhandledrejection', handler);
	}, []); // empty dep array = register once on mount, clean up on unmount

	const { isBigPicture } = useBigPicture();

	if (isBigPicture) return <BigPictureLayout />;
	else return <DesktopLayout />;
};

export default Layout;
