import { BrowserRouter } from 'react-router-dom';
import { Router } from './router';
import { ToastProvider } from './components/Toast';

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Router />
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
