const {
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getActiveEmployees,
  getEmployeesByRole
} = require('../../src/petrol/employees');

describe('petrol/employees', () => {
  describe('createEmployee', () => {
    it('should create a valid employee', () => {
      const emp = createEmployee({
        name: 'Juma Hassan', phone: '+255 712 111 222',
        role: 'attendant', notes: 'Day shift'
      });
      expect(emp).not.toBeNull();
      expect(emp.name).toBe('Juma Hassan');
      expect(emp.role).toBe('attendant');
      expect(emp.status).toBe('active');
    });

    it('should return null for empty name', () => {
      expect(createEmployee({ name: '' })).toBeNull();
    });

    it('should return null for whitespace name', () => {
      expect(createEmployee({ name: '   ' })).toBeNull();
    });

    it('should trim name', () => {
      const emp = createEmployee({ name: '  Juma  ' });
      expect(emp.name).toBe('Juma');
    });

    it('should default role to attendant', () => {
      const emp = createEmployee({ name: 'Test' });
      expect(emp.role).toBe('attendant');
    });

    it('should use provided id', () => {
      const emp = createEmployee({ id: 'custom', name: 'Test' });
      expect(emp.id).toBe('custom');
    });
  });

  describe('updateEmployee', () => {
    it('should update employee fields', () => {
      const employees = [
        { id: 'e1', name: 'Old', phone: '', role: 'attendant', status: 'active', notes: '' }
      ];
      updateEmployee(employees, 'e1', { name: 'New Name', role: 'guard' });
      expect(employees[0].name).toBe('New Name');
      expect(employees[0].role).toBe('guard');
    });

    it('should not modify for non-existent id', () => {
      const employees = [{ id: 'e1', name: 'Test' }];
      updateEmployee(employees, 'xxx', { name: 'New' });
      expect(employees[0].name).toBe('Test');
    });
  });

  describe('deleteEmployee', () => {
    it('should remove employee by id', () => {
      const employees = [{ id: 'e1' }, { id: 'e2' }];
      expect(deleteEmployee(employees, 'e1')).toHaveLength(1);
    });
  });

  describe('getActiveEmployees', () => {
    it('should return only active employees', () => {
      const employees = [
        { id: 'e1', status: 'active' },
        { id: 'e2', status: 'inactive' },
        { id: 'e3', status: 'active' }
      ];
      expect(getActiveEmployees(employees)).toHaveLength(2);
    });
  });

  describe('getEmployeesByRole', () => {
    it('should filter by role', () => {
      const employees = [
        { id: 'e1', role: 'attendant' },
        { id: 'e2', role: 'guard' },
        { id: 'e3', role: 'attendant' }
      ];
      expect(getEmployeesByRole(employees, 'attendant')).toHaveLength(2);
      expect(getEmployeesByRole(employees, 'guard')).toHaveLength(1);
    });
  });
});
