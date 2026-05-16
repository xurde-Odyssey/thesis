import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import './App.css'
import { Layout } from './components/layouts/layout';
import { Dashboard } from './pages/dashboard';
import { Analytics } from './pages/analytics';
import { Reports } from './pages/reports';

function App() {
  return (
    <Router>
      <Routes>
         <Route element={<Layout />}>
            <Route path="/" element={<Dashboard/>} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/reports" element={<Reports />} />
          </Route>
      </Routes>
    </Router>
  );
}
export default App;
