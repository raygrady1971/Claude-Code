import { BrowserRouter, Routes, Route } from 'react-router-dom';
import TripList from './components/TripList';
import TripForm from './components/TripForm';
import TripDetail from './components/TripDetail';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          <Route path="/" element={<TripList />} />
          <Route path="/new" element={<TripForm />} />
          <Route path="/edit/:id" element={<TripForm />} />
          <Route path="/trip/:id" element={<TripDetail />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
