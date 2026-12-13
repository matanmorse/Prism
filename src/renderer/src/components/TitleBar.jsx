import PrismIcon from './PrismIcon';

import '../styles/TitleBar.css';
const TitleBar = () => {
	const version = __APP_VERSION__;
	return (
		<div className="title-bar">
			<div className="title-box">
				<PrismIcon size={1.25} />
				<div className="title">Prism v{version}</div>
			</div>
			<div className="window-controls">
				<button className="btn" onClick={() => window.windowService.minimize()}>
					–
				</button>
				<button className="btn" onClick={() => window.windowService.maximize()}>
					□
				</button>
				<button className="btn" onClick={() => window.windowService.close()}>
					×
				</button>
			</div>
		</div>
	);
};

export default TitleBar;
