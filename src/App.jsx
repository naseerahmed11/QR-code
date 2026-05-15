import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './Home';
import ScanPage from './ScanPage';
import ResultPage from './ResultPage';

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/scan" element={<ScanPage />} />
      <Route path="/result" element={<ResultPage />} />
    </Routes>
  );
};

export default App;