import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import { FixedSizeList } from 'react-window';

const ITEM_HEIGHT = 50;

function Items() {
  const { items, fetchItems, loading, error, pagination } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const isMountedRef = useRef(true);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (isMountedRef.current) {
        setCurrentPage(1);
        fetchItems(1, pageSize, searchQuery);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, pageSize, fetchItems]);

  useEffect(() => {
    if (isMountedRef.current) {
      fetchItems(currentPage, pageSize, searchQuery);
    }
  }, [currentPage, pageSize, fetchItems, searchQuery]);

  const handlePageChange = useCallback((newPage) => {
    if (isMountedRef.current && newPage >= 1 && newPage <= pagination.totalPages) {
      setCurrentPage(newPage);
    }
  }, [pagination.totalPages]);

  const handlePageSizeChange = useCallback((e) => {
    if (isMountedRef.current) {
      setPageSize(Number(e.target.value));
      setCurrentPage(1);
    }
  }, []);

  const Row = useCallback(({ index, style }) => {
    const item = items[index];
    if (!item) return null;
    
    return (
      <div style={style}>
        <div style={styles.listItem}>
          <Link to={`/items/${item.id}`} style={styles.link}>
            <div style={styles.itemContent}>
              <span style={styles.itemName}>{item.name}</span>
              <span style={styles.itemCategory}>{item.category}</span>
              <span style={styles.itemPrice}>${item.price}</span>
            </div>
          </Link>
        </div>
      </div>
    );
  }, [items]);

  if (loading && items.length === 0) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading items...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>Error: {error}</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Items</h1>
        <div style={styles.controls}>
          <input
            type="text"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
            aria-label="Search items"
          />
          <select
            value={pageSize}
            onChange={handlePageSizeChange}
            style={styles.pageSizeSelect}
            aria-label="Items per page"
          >
            <option value={10}>10 per page</option>
            <option value={20}>20 per page</option>
            <option value={50}>50 per page</option>
            <option value={100}>100 per page</option>
          </select>
        </div>
      </div>

      {items.length === 0 ? (
        <div style={styles.emptyState}>No items found</div>
      ) : (
        <>
          <div style={styles.listContainer}>
            <FixedSizeList
              height={Math.min(600, items.length * ITEM_HEIGHT)}
              itemCount={items.length}
              itemSize={ITEM_HEIGHT}
              width="100%"
            >
              {Row}
            </FixedSizeList>
          </div>

          <div style={styles.pagination}>
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1 || loading}
              style={{
                ...styles.paginationButton,
                ...((currentPage === 1 || loading) && styles.paginationButtonDisabled)
              }}
              aria-label="Previous page"
            >
              Previous
            </button>
            <span style={styles.paginationInfo}>
              Page {currentPage} of {pagination.totalPages} ({pagination.total} total items)
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= pagination.totalPages || loading}
              style={{
                ...styles.paginationButton,
                ...((currentPage >= pagination.totalPages || loading) && styles.paginationButtonDisabled)
              }}
              aria-label="Next page"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    maxWidth: '1200px',
    margin: '0 auto'
  },
  header: {
    marginBottom: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '15px'
  },
  title: {
    margin: 0,
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#333'
  },
  controls: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center'
  },
  searchInput: {
    padding: '8px 12px',
    fontSize: '14px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    minWidth: '200px'
  },
  pageSizeSelect: {
    padding: '8px 12px',
    fontSize: '14px',
    border: '1px solid #ddd',
    borderRadius: '4px'
  },
  listContainer: {
    border: '1px solid #ddd',
    borderRadius: '4px',
    overflow: 'hidden',
    backgroundColor: '#fff'
  },
  listItem: {
    borderBottom: '1px solid #eee',
    padding: '0 15px'
  },
  link: {
    textDecoration: 'none',
    color: 'inherit',
    display: 'block'
  },
  itemContent: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 0',
    gap: '15px'
  },
  itemName: {
    fontWeight: '500',
    flex: 1,
    color: '#333'
  },
  itemCategory: {
    color: '#666',
    fontSize: '14px',
    minWidth: '120px'
  },
  itemPrice: {
    fontWeight: 'bold',
    color: '#2c5aa0',
    minWidth: '80px',
    textAlign: 'right'
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '15px',
    marginTop: '20px',
    padding: '15px'
  },
  paginationButton: {
    padding: '8px 16px',
    fontSize: '14px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    backgroundColor: '#fff',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  paginationButtonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    backgroundColor: '#f5f5f5'
  },
  paginationInfo: {
    fontSize: '14px',
    color: '#666'
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '16px',
    color: '#666'
  },
  error: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '16px',
    color: '#d32f2f',
    backgroundColor: '#ffebee',
    borderRadius: '4px'
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '16px',
    color: '#666'
  }
};

export default Items;