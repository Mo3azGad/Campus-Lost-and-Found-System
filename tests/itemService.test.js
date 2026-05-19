const { validateItemPayload } = require('../backend/src/services/itemService');
const { validateRegisterPayload, validateLoginPayload } = require('../backend/src/services/authService');

describe('Item business logic validation', () => {
  const validPayload = {
    title: 'Student ID Card',
    description: 'A student ID card found near the library entrance.',
    category: 'ID Cards',
    location: 'Main Library',
    status: 'Found',
    priority: 'High',
    contactName: 'Moaz Gad',
    contactEmail: 'moaz@example.com'
  };

  test('accepts a valid item payload', () => {
    const result = validateItemPayload(validPayload);
    expect(result.title).toBe('Student ID Card');
    expect(result.contactEmail).toBe('moaz@example.com');
  });

  test('rejects short titles', () => {
    expect(() => validateItemPayload({ ...validPayload, title: 'ID' })).toThrow('Title must be at least 3 characters');
  });

  test('rejects invalid emails', () => {
    expect(() => validateItemPayload({ ...validPayload, contactEmail: 'wrong-email' })).toThrow('valid contact email');
  });

  test('rejects unsupported categories', () => {
    expect(() => validateItemPayload({ ...validPayload, category: 'Food' })).toThrow('Category must be one of');
  });
});

describe('Authentication validation', () => {
  test('accepts a valid register payload', () => {
    const result = validateRegisterPayload({ name: 'Moaz Gad', email: 'MOAZ@example.com', password: 'password123' });
    expect(result.email).toBe('moaz@example.com');
  });

  test('rejects weak register password', () => {
    expect(() => validateRegisterPayload({ name: 'Moaz Gad', email: 'moaz@example.com', password: '123' })).toThrow('Password must be at least 6 characters');
  });

  test('rejects invalid login email', () => {
    expect(() => validateLoginPayload({ email: 'wrong-email', password: 'password123' })).toThrow('Email and password are required');
  });
});
