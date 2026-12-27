import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter/wght.css';
import './lib/transitions/ui-generation.css';
import './lib/transitions/text-image-generation.css';
import './styles.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
