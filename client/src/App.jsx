import { ApplicationProvider } from './context/ApplicationContext';
import { Dashboard } from './pages/Dashboard';

export default function App() {
  return (
    <ApplicationProvider>
      <Dashboard />
    </ApplicationProvider>
  );
}
