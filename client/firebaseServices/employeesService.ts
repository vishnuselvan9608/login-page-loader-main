import { db } from '../firebaseConfig';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  getDocs, 
  query, 
  where,
  orderBy, 
  onSnapshot,
  serverTimestamp 
} from 'firebase/firestore';
import { Employee } from '@/types';

// Firebase Employees Service
export class EmployeesService {
  private static COLLECTION_NAME = 'employees';

  // Get all employees
  static async getAll(): Promise<Employee[]> {
    try {
      const q = query(collection(db, this.COLLECTION_NAME), orderBy('name', 'asc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Employee));
    } catch (error) {
      console.error('Error fetching employees:', error);
      throw error;
    }
  }

  // Add new employee
  static async add(employee: Omit<Employee, 'id'>): Promise<string> {
    try {
      const employeeData: any = {
        name: employee.name,
        age: employee.age,
        address: employee.address,
        role: employee.role,
        salary: employee.salary,
        faceEnrolled: employee.faceEnrolled || false,
        fingerprintEnrolled: employee.fingerprintEnrolled || false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // Only add faceImage if it exists and is a valid string
      if (employee.faceImage && typeof employee.faceImage === 'string') {
        employeeData.faceImage = employee.faceImage;
      }

      const docRef = await addDoc(collection(db, this.COLLECTION_NAME), employeeData);
      return docRef.id;
    } catch (error) {
      console.error('Error adding employee:', error);
      throw error;
    }
  }

  // Update employee
  static async update(id: string, updates: Partial<Employee>): Promise<void> {
    try {
      const employeeRef = doc(db, this.COLLECTION_NAME, id);
      await updateDoc(employeeRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error updating employee:', error);
      throw error;
    }
  }

  // Delete employee
  static async delete(id: string): Promise<void> {
    try {
      const employeeRef = doc(db, this.COLLECTION_NAME, id);
      await deleteDoc(employeeRef);
    } catch (error) {
      console.error('Error deleting employee:', error);
      throw error;
    }
  }

  // Real-time listener for employees
  static onEmployeesChange(callback: (employees: Employee[]) => void) {
    const q = query(collection(db, this.COLLECTION_NAME), orderBy('name', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const employees = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Employee));
      callback(employees);
    });
  }
}
