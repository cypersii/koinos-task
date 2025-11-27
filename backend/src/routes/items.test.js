const request = require('supertest');
const express = require('express');

const mockReadFile = jest.fn();
const mockWriteFile = jest.fn();

jest.mock('fs', () => ({
  promises: {
    readFile: (...args) => mockReadFile(...args),
    writeFile: (...args) => mockWriteFile(...args)
  }
}));

const itemsRouter = require('./items');

describe('Items Routes', () => {
  let app;
  const mockItems = [
    { id: 1, name: 'Laptop Pro', category: 'Electronics', price: 2499 },
    { id: 2, name: 'Noise Cancelling Headphones', category: 'Electronics', price: 399 },
    { id: 3, name: 'Ergonomic Chair', category: 'Furniture', price: 799 }
  ];

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/items', itemsRouter);
    jest.clearAllMocks();
    mockReadFile.mockClear();
    mockWriteFile.mockClear();
  });

  describe('GET /api/items', () => {
    it('should return all items', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify(mockItems));

      const res = await request(app)
        .get('/api/items')
        .expect(200);

      expect(res.body.items).toHaveLength(3);
      expect(res.body.pagination.total).toBe(3);
    });

    it('should filter items by search query', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify(mockItems));

      const res = await request(app)
        .get('/api/items?q=laptop')
        .expect(200);

      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0].name).toBe('Laptop Pro');
    });

    it('should paginate results', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify(mockItems));

      const res = await request(app)
        .get('/api/items?page=1&pageSize=2')
        .expect(200);

      expect(res.body.items).toHaveLength(2);
      expect(res.body.pagination.page).toBe(1);
      expect(res.body.pagination.pageSize).toBe(2);
      expect(res.body.pagination.totalPages).toBe(2);
    });

    it('should handle empty results', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify([]));

      const res = await request(app)
        .get('/api/items')
        .expect(200);

      expect(res.body.items).toHaveLength(0);
      expect(res.body.pagination.total).toBe(0);
    });

    it('should handle file read errors', async () => {
      mockReadFile.mockRejectedValue(new Error('File not found'));

      await request(app)
        .get('/api/items')
        .expect(500);
    });
  });

  describe('GET /api/items/:id', () => {
    it('should return a single item by id', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify(mockItems));

      const res = await request(app)
        .get('/api/items/1')
        .expect(200);

      expect(res.body.id).toBe(1);
      expect(res.body.name).toBe('Laptop Pro');
    });

    it('should return 404 for non-existent item', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify(mockItems));

      await request(app)
        .get('/api/items/999')
        .expect(404);
    });

    it('should return 404 for invalid id format', async () => {
      mockReadFile.mockResolvedValue(JSON.stringify(mockItems));

      await request(app)
        .get('/api/items/abc')
        .expect(404);
    });
  });

  describe('POST /api/items', () => {
    it('should create a new item', async () => {
      const newItem = { name: 'New Item', category: 'Test', price: 100 };
      mockReadFile.mockResolvedValue(JSON.stringify(mockItems));
      mockWriteFile.mockResolvedValue();

      const res = await request(app)
        .post('/api/items')
        .send(newItem)
        .expect(201);

      expect(res.body.name).toBe(newItem.name);
      expect(res.body.id).toBeDefined();
      expect(mockWriteFile).toHaveBeenCalled();
    });

    it('should reject item without name', async () => {
      const invalidItem = { category: 'Test', price: 100 };
      mockReadFile.mockResolvedValue(JSON.stringify(mockItems));

      await request(app)
        .post('/api/items')
        .send(invalidItem)
        .expect(400);
    });

    it('should reject item without category', async () => {
      const invalidItem = { name: 'Test', price: 100 };
      mockReadFile.mockResolvedValue(JSON.stringify(mockItems));

      await request(app)
        .post('/api/items')
        .send(invalidItem)
        .expect(400);
    });

    it('should reject item without price', async () => {
      const invalidItem = { name: 'Test', category: 'Test' };
      mockReadFile.mockResolvedValue(JSON.stringify(mockItems));

      await request(app)
        .post('/api/items')
        .send(invalidItem)
        .expect(400);
    });

    it('should reject item with invalid price type', async () => {
      const invalidItem = { name: 'Test', category: 'Test', price: 'not-a-number' };
      mockReadFile.mockResolvedValue(JSON.stringify(mockItems));

      await request(app)
        .post('/api/items')
        .send(invalidItem)
        .expect(400);
    });

    it('should handle file write errors', async () => {
      const newItem = { name: 'New Item', category: 'Test', price: 100 };
      mockReadFile.mockResolvedValue(JSON.stringify(mockItems));
      mockWriteFile.mockRejectedValue(new Error('Write failed'));

      await request(app)
        .post('/api/items')
        .send(newItem)
        .expect(500);
    });
  });
});

