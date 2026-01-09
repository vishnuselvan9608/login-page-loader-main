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
import { Vendor } from '@/types';

// Firebase Vendors Service
export class VendorsService {
  private static COLLECTION_NAME = 'vendors';

  // Get all vendors
  static async getAll(): Promise<Vendor[]> {
    try {
      const q = query(collection(db, this.COLLECTION_NAME), orderBy('name', 'asc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vendor));
    } catch (error) {
      console.error('Error fetching vendors:', error);
      throw error;
    }
  }

  // Add new vendor
  static async add(vendor: Omit<Vendor, 'id'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, this.COLLECTION_NAME), {
        ...vendor,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error adding vendor:', error);
      throw error;
    }
  }

  // Update vendor
  static async update(id: string, updates: Partial<Vendor>): Promise<void> {
    try {
      const vendorRef = doc(db, this.COLLECTION_NAME, id);
      await updateDoc(vendorRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error updating vendor:', error);
      throw error;
    }
  }

  // Delete vendor
  static async delete(id: string): Promise<void> {
    try {
      const vendorRef = doc(db, this.COLLECTION_NAME, id);
      await deleteDoc(vendorRef);
    } catch (error) {
      console.error('Error deleting vendor:', error);
      throw error;
    }
  }

  // Real-time listener for vendors
  static onVendorsChange(callback: (vendors: Vendor[]) => void) {
    const q = query(collection(db, this.COLLECTION_NAME), orderBy('name', 'asc'));
    return onSnapshot(q, (snapshot) => {
      const vendors = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vendor));
      callback(vendors);
    });
  }
}
