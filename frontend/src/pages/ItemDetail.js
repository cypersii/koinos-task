import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    
    fetch(`http://localhost:3001/api/items/${id}`)
      .then(async res => {
        const contentType = res.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          const text = await res.text();
          throw new Error(res.status === 404 ? 'Item not found' : `Server error: ${text.substring(0, 100)}`);
        }
        
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          throw new Error(errorData.message || `Error ${res.status}: Item not found`);
        }
        
        return res.json();
      })
      .then(data => {
        if (isMountedRef.current) {
          setItem(data);
          setLoading(false);
        }
      })
      .catch(err => {
        if (isMountedRef.current) {
          const errorMessage = err.message.includes('JSON') 
            ? 'Invalid response from server. Please check if the backend is running.'
            : err.message;
          setError(errorMessage);
          setLoading(false);
          setTimeout(() => navigate('/'), 3000);
        }
      });
  }, [id, navigate]);

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>
          <div style={styles.spinnerContainer}>
            <div style={styles.spinner}></div>
          </div>
          <p>Loading item details...</p>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>
          <h2>Item Not Found</h2>
          <p>{error || 'The requested item could not be found.'}</p>
          <p>Redirecting to items list...</p>
          <Link to="/" style={styles.backLink}>Go back to items</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <Link to="/" style={styles.backLink}>← Back to Items</Link>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>{item.name}</h1>
          <span style={styles.categoryBadge}>{item.category}</span>
        </div>
        <div style={styles.content}>
          <div style={styles.detailRow}>
            <span style={styles.label}>ID:</span>
            <span style={styles.value}>#{item.id}</span>
          </div>
          <div style={styles.detailRow}>
            <span style={styles.label}>Category:</span>
            <span style={styles.value}>{item.category}</span>
          </div>
          <div style={styles.detailRow}>
            <span style={styles.label}>Price:</span>
            <span style={styles.price}>${item.price.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    maxWidth: '800px',
    margin: '0 auto',
    minHeight: 'calc(100vh - 100px)'
  },
  backLink: {
    display: 'inline-block',
    marginBottom: '20px',
    color: '#2c5aa0',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'color 0.2s'
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    padding: '30px',
    border: '1px solid #e0e0e0'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    paddingBottom: '20px',
    borderBottom: '2px solid #f0f0f0'
  },
  title: {
    margin: 0,
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#333',
    flex: 1
  },
  categoryBadge: {
    backgroundColor: '#e3f2fd',
    color: '#1976d2',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '500'
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  detailRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '12px 0',
    borderBottom: '1px solid #f5f5f5'
  },
  label: {
    fontSize: '16px',
    color: '#666',
    minWidth: '120px',
    fontWeight: '500'
  },
  value: {
    fontSize: '16px',
    color: '#333'
  },
  price: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#2c5aa0'
  },
  loading: {
    textAlign: 'center',
    padding: '60px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px'
  },
  spinnerContainer: {
    width: '40px',
    height: '40px'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #2c5aa0',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    '@keyframes spin': {
      '0%': { transform: 'rotate(0deg)' },
      '100%': { transform: 'rotate(360deg)' }
    }
  },
  error: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: '#ffebee',
    borderRadius: '8px',
    color: '#d32f2f'
  }
};

if (typeof document !== 'undefined' && !document.getElementById('spinner-styles')) {
  const styleSheet = document.createElement('style');
  styleSheet.id = 'spinner-styles';
  styleSheet.textContent = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(styleSheet);
}

export default ItemDetail;