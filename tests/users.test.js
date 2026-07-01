const {
  createUser,
  updateUser,
  deleteUser,
  assignUserToCompany,
  removeUserFromCompany,
  getUsersForCompany
} = require('../src/users');

describe('users', () => {
  describe('createUser', () => {
    it('should create a valid user', () => {
      const user = createUser({
        name: 'Ali Mgeni',
        email: 'ali@test.com',
        role: 'manager',
        companies: ['co1']
      }, []);
      expect(user).not.toBeNull();
      expect(user.name).toBe('Ali Mgeni');
      expect(user.email).toBe('ali@test.com');
      expect(user.role).toBe('manager');
      expect(user.status).toBe('active');
      expect(user.companies).toEqual(['co1']);
      expect(user.id).toBeDefined();
    });

    it('should return null for missing name', () => {
      const user = createUser({ email: 'test@test.com', role: 'cashier' }, []);
      expect(user).toBeNull();
    });

    it('should return null for empty name', () => {
      const user = createUser({ name: '', email: 'test@test.com' }, []);
      expect(user).toBeNull();
    });

    it('should return null for missing email', () => {
      const user = createUser({ name: 'Test' }, []);
      expect(user).toBeNull();
    });

    it('should return null for duplicate email', () => {
      const existing = [{ email: 'ali@test.com' }];
      const user = createUser({ name: 'New Ali', email: 'ali@test.com' }, existing);
      expect(user).toBeNull();
    });

    it('should check duplicate email case-insensitively', () => {
      const existing = [{ email: 'ALI@Test.com' }];
      const user = createUser({ name: 'New Ali', email: 'ali@test.com' }, existing);
      expect(user).toBeNull();
    });

    it('should trim name and email', () => {
      const user = createUser({ name: '  Ali  ', email: '  ali@test.com  ' }, []);
      expect(user.name).toBe('Ali');
      expect(user.email).toBe('ali@test.com');
    });

    it('should default role to cashier', () => {
      const user = createUser({ name: 'Test', email: 'test@test.com' }, []);
      expect(user.role).toBe('cashier');
    });

    it('should default status to active', () => {
      const user = createUser({ name: 'Test', email: 'test@test.com' }, []);
      expect(user.status).toBe('active');
    });
  });

  describe('updateUser', () => {
    it('should update user fields', () => {
      const users = [
        { id: 'u1', name: 'Old', email: 'old@test.com', role: 'cashier', status: 'active', notes: '', companies: [] }
      ];
      updateUser(users, 'u1', { name: 'New', role: 'manager' });
      expect(users[0].name).toBe('New');
      expect(users[0].role).toBe('manager');
    });

    it('should preserve unchanged fields', () => {
      const users = [
        { id: 'u1', name: 'Test', email: 'test@test.com', role: 'cashier', status: 'active', notes: 'orig', companies: ['co1'] }
      ];
      updateUser(users, 'u1', { name: 'Updated' });
      expect(users[0].email).toBe('test@test.com');
      expect(users[0].notes).toBe('orig');
      expect(users[0].companies).toEqual(['co1']);
    });

    it('should handle non-existent user', () => {
      const users = [{ id: 'u1', name: 'Test' }];
      const result = updateUser(users, 'nonexistent', { name: 'New' });
      expect(result[0].name).toBe('Test');
    });

    it('should allow updating companies list', () => {
      const users = [
        { id: 'u1', name: 'Test', companies: ['co1'] }
      ];
      updateUser(users, 'u1', { companies: ['co1', 'co2'] });
      expect(users[0].companies).toEqual(['co1', 'co2']);
    });
  });

  describe('deleteUser', () => {
    it('should remove user by id', () => {
      const users = [
        { id: 'u1', name: 'A' },
        { id: 'u2', name: 'B' }
      ];
      const result = deleteUser(users, 'u1');
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('u2');
    });

    it('should return unchanged array for non-existent id', () => {
      const users = [{ id: 'u1', name: 'A' }];
      const result = deleteUser(users, 'nonexistent');
      expect(result).toHaveLength(1);
    });
  });

  describe('assignUserToCompany', () => {
    it('should add company to user assignments', () => {
      const users = [{ id: 'u1', name: 'Test', companies: ['co1'] }];
      assignUserToCompany(users, 'u1', 'co2');
      expect(users[0].companies).toEqual(['co1', 'co2']);
    });

    it('should not duplicate company assignment', () => {
      const users = [{ id: 'u1', name: 'Test', companies: ['co1'] }];
      assignUserToCompany(users, 'u1', 'co1');
      expect(users[0].companies).toEqual(['co1']);
    });

    it('should initialize companies array if missing', () => {
      const users = [{ id: 'u1', name: 'Test' }];
      assignUserToCompany(users, 'u1', 'co1');
      expect(users[0].companies).toEqual(['co1']);
    });

    it('should handle non-existent user', () => {
      const users = [{ id: 'u1', name: 'Test', companies: [] }];
      assignUserToCompany(users, 'nonexistent', 'co1');
      expect(users[0].companies).toEqual([]);
    });
  });

  describe('removeUserFromCompany', () => {
    it('should remove company from user assignments', () => {
      const users = [{ id: 'u1', name: 'Test', companies: ['co1', 'co2'] }];
      removeUserFromCompany(users, 'u1', 'co1');
      expect(users[0].companies).toEqual(['co2']);
    });

    it('should handle non-existent company in assignments', () => {
      const users = [{ id: 'u1', name: 'Test', companies: ['co1'] }];
      removeUserFromCompany(users, 'u1', 'co3');
      expect(users[0].companies).toEqual(['co1']);
    });

    it('should handle user without companies array', () => {
      const users = [{ id: 'u1', name: 'Test' }];
      const result = removeUserFromCompany(users, 'u1', 'co1');
      expect(result).toHaveLength(1);
    });
  });

  describe('getUsersForCompany', () => {
    const users = [
      { id: 'u1', name: 'Owner', role: 'owner', companies: ['co1', 'co2'] },
      { id: 'u2', name: 'Manager', role: 'manager', companies: ['co1'] },
      { id: 'u3', name: 'Cashier', role: 'cashier', companies: ['co2'] },
      { id: 'u4', name: 'Viewer', role: 'viewer', companies: ['co1', 'co2'] }
    ];

    it('should include owner regardless of assignment', () => {
      const result = getUsersForCompany(users, 'co2');
      expect(result.find(u => u.role === 'owner')).toBeDefined();
    });

    it('should include assigned non-owner users', () => {
      const result = getUsersForCompany(users, 'co1');
      expect(result).toHaveLength(3); // owner + manager + viewer
    });

    it('should not include unassigned non-owner users', () => {
      const result = getUsersForCompany(users, 'co1');
      expect(result.find(u => u.id === 'u3')).toBeUndefined();
    });

    it('should handle company with no non-owner users', () => {
      const result = getUsersForCompany(users, 'co999');
      expect(result).toHaveLength(1); // only owner
    });
  });
});
