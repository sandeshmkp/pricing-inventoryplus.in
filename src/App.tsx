import { HashRouter, Routes, Route } from 'react-router-dom';
import PricingTable from './PricingTable';
import PlanDetailsPage from './PlanDetailsPage';

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<PricingTable />} />
        <Route path="/buy/:planId" element={<PlanDetailsPage />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
