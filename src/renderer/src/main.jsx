import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom';
import { init } from '@noriginmedia/norigin-spatial-navigation-core';

import { BigPictureProvider } from './contexts/BigPictureContext.jsx';
import { ConfigProvider } from './contexts/ConfigContext.jsx';
import { LibraryProvider } from './contexts/LibraryContext.jsx';
import { ModalProvider } from './contexts/ModalContext.jsx';
import { EmulatorProvider } from './contexts/SharedContext.jsx';
import BigPictureEmulatorSettings from './pages/BigPictureEmulatorSettings.jsx';
import BigPictureLibrarySettings from './pages/BigPictureLibrarySettings.jsx';
import BigPictureSettings from './pages/BigPictureSettings.jsx';
import Layout from './pages/Layout.jsx';
import App from './pages/Library.jsx';

import './styles/index.css';

export const Router = import.meta.env.DEV ? BrowserRouter : HashRouter;

init({
	debug: false,
	visualDebug: false,
});

createRoot(document.getElementById('main')).render(
	<StrictMode>
		<Router>
			<ConfigProvider>
				<BigPictureProvider>
					<EmulatorProvider>
						<LibraryProvider>
							<ModalProvider>
								<Routes>
									<Route path="/" element={<Layout />}>
										<Route index element={<App />} />
										<Route
											path="/emulator_settings"
											element={<BigPictureEmulatorSettings />}
										/>
										<Route
											path="/library_settings"
											element={<BigPictureLibrarySettings />}
										/>
										<Route path="/settings" element={<BigPictureSettings />} />
									</Route>
								</Routes>
							</ModalProvider>
						</LibraryProvider>
					</EmulatorProvider>
				</BigPictureProvider>
			</ConfigProvider>
		</Router>
	</StrictMode>,
);
