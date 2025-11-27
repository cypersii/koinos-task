import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Items from './Items';
import ItemDetail from './ItemDetail';
import { DataProvider } from '../state/DataContext';

const styles = {
  nav: {
    padding: '16px 20px',
    borderBottom: '1px solid #e0e0e0',
    backgroundColor: '#fff',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
  },
  navLink: {
    textDecoration: 'none',
    color: '#2c5aa0',
    fontSize: '18px',
    fontWeight: '500',
    transition: 'color 0.2s'
  },
  main: {
    minHeight: 'calc(100vh - 60px)',
    backgroundColor: '#f5f5f5'
  }
};

function App() {
  return (
    <DataProvider>
      <nav style={styles.nav}>
        <Link to="/" style={styles.navLink}>Items Catalog</Link>
      </nav>
      <main style={styles.main}>
        <Routes>
          <Route path="/" element={<Items />} />
          <Route path="/items/:id" element={<ItemDetail />} />
        </Routes>
      </main>
    </DataProvider>
  );
}

export default App;