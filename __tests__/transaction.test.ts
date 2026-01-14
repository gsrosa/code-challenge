import axios from 'axios';
import { Transaction } from '@/src/model/transaction';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';
const API_URL = `${BASE_URL}/transaction`;

describe('Transaction API', () => {
  const testTransaction = {
    amount: 100.50,
    description: 'Test transaction for validation',
  };

  let createdTransactionId: string | null = null;

  it('should successfully create a transaction via POST', async () => {
    const response = await axios.post<Transaction>(API_URL, testTransaction);

    expect(response.status).toBe(201);
    expect(response.data).toHaveProperty('id');
    expect(response.data).toHaveProperty('amount');
    expect(response.data).toHaveProperty('description');
    expect(response.data).toHaveProperty('date');

    expect(response.data.amount).toBe(testTransaction.amount);
    expect(response.data.description).toBe(testTransaction.description);
    expect(typeof response.data.id).toBe('string');
    expect(response.data.id.length).toBeGreaterThan(0);
    expect(typeof response.data.date).toBe('string');
    expect(response.data.date).toMatch(/^\d{4}\/\d{2}\/\d{2}$/);

    createdTransactionId = response.data.id;
  });

  it('should retrieve transactions via GET and validate the created transaction exists', async () => {
    const response = await axios.get<Transaction[]>(API_URL);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.data)).toBe(true);

    const foundTransaction = response.data.find(
      (t) => t.id === createdTransactionId
    );

    expect(foundTransaction).toBeDefined();
    expect(foundTransaction?.amount).toBe(testTransaction.amount);
    expect(foundTransaction?.description).toBe(testTransaction.description);
    expect(foundTransaction?.id).toBe(createdTransactionId);
  });

  it('should handle invalid input gracefully', async () => {
    await expect(
      axios.post(API_URL, {
        amount: 'invalid',
        description: '',
      })
    ).rejects.toMatchObject({
      response: {
        status: 400,
        data: expect.objectContaining({
          error: expect.any(String),
        }),
      },
    });
  });

  it('should handle missing required fields', async () => {
    await expect(
      axios.post(API_URL, {
        amount: 50,
      })
    ).rejects.toMatchObject({
      response: {
        status: 400,
        data: expect.objectContaining({
          error: expect.any(String),
        }),
      },
    });
  });

  it('should validate that multiple transactions can be added', async () => {
    const transaction1 = { amount: 25.75, description: 'First transaction' };
    const transaction2 = { amount: 50.25, description: 'Second transaction' };

    const response1 = await axios.post<Transaction>(API_URL, transaction1);
    const response2 = await axios.post<Transaction>(API_URL, transaction2);

    expect(response1.status).toBe(201);
    expect(response2.status).toBe(201);
    expect(response1.data.id).not.toBe(response2.data.id);

    const getAllResponse = await axios.get<Transaction[]>(API_URL);
    const allIds = getAllResponse.data.map((t) => t.id);

    expect(allIds).toContain(response1.data.id);
    expect(allIds).toContain(response2.data.id);
  });
});

