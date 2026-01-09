import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Employee,
  AttendanceRecord,
  Client,
  ProjectFile,
  PaymentStage,
  Transaction,
  Appointment,
  Material,
  Supplier,
  MaterialOrder,
  Vendor,
  PAYMENT_STAGES_TEMPLATE,
} from '@/types';

interface DataContextType {
  employees: Employee[];
  attendance: AttendanceRecord[];
  clients: Client[];
  projectFiles: ProjectFile[];
  paymentStages: PaymentStage[];
  transactions: Transaction[];
  appointments: Appointment[];
  materials: Material[];
  suppliers: Supplier[];
  materialOrders: MaterialOrder[];
  vendors: Vendor[];
  addEmployee: (employee: Employee) => Promise<void>;
  updateEmployee: (employee: Employee) => Promise<void>;
  deleteEmployee: (employeeId: string) => Promise<void>;
  markAttendance: (employeeId: string, date: string, status: 'present' | 'absent') => Promise<void>;
  deleteAttendance: (employeeId: string, date: string) => Promise<void>;
  deleteClient: (clientId: string) => Promise<void>;
  addClient: (client: Client, customStages?: { name: string; amount: number }[]) => Promise<void>;
  addProjectFile: (file: ProjectFile) => Promise<void>;
  deleteProjectFile: (fileId: string) => Promise<void>;
  updatePaymentStage: (stage: PaymentStage) => Promise<void>;
  addPaymentStage: (stage: PaymentStage) => Promise<void>;
  deletePaymentStage: (stageId: string) => Promise<void>;
  addTransaction: (transaction: Transaction) => Promise<void>;
  addAppointment: (appointment: Appointment) => Promise<void>;
  addMaterialOrder: (order: MaterialOrder) => Promise<void>;
  updateMaterialOrder: (order: MaterialOrder) => Promise<void>;
  deleteMaterialOrder: (orderId: string) => Promise<void>;
  addVendor: (vendor: Vendor) => Promise<void>;
  updateVendor: (vendor: Vendor) => Promise<void>;
  deleteVendor: (vendorId: string) => Promise<void>;
  isLoading: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEYS = {
  employees: '@erp_employees',
  attendance: '@erp_attendance',
  clients: '@erp_clients',
  projectFiles: '@erp_project_files',
  paymentStages: '@erp_payment_stages',
  transactions: '@erp_transactions',
  appointments: '@erp_appointments',
  materialOrders: '@erp_material_orders',
  vendors: '@erp_vendors',
};

const INITIAL_EMPLOYEES: Employee[] = [
  { id: '1', name: 'Rajesh Kumar', age: 35, address: '123 Main St', role: 'mason', salary: 800, faceImage: undefined },
  { id: '2', name: 'Suresh Patel', age: 28, address: '456 Oak Ave', role: 'labor', salary: 500, faceImage: undefined },
  { id: '3', name: 'Amit Singh', age: 42, address: '789 Pine Rd', role: 'supervisor', salary: 1200, faceImage: undefined },
  { id: '4', name: 'Vikram Sharma', age: 30, address: '321 Elm St', role: 'engineer', salary: 1500, faceImage: undefined },
  { id: '5', name: 'Deepak Verma', age: 25, address: '654 Maple Dr', role: 'labor', salary: 500, faceImage: undefined },
];

const INITIAL_CLIENTS: Client[] = [
  { id: '1', name: 'Mr. Anil Gupta', projectName: 'Green Valley Apartments', status: 'active' },
  { id: '2', name: 'Mrs. Priya Mehta', projectName: 'Sunrise Villa', status: 'active' },
  { id: '3', name: 'Mr. Rohit Kapoor', projectName: 'Blue Horizon Tower', status: 'pending' },
];

const INITIAL_MATERIALS: Material[] = [
  { id: '1', name: 'Cement', unitPrice: 350, unit: 'bag' },
  { id: '2', name: 'Steel Bars', unitPrice: 65, unit: 'kg' },
  { id: '3', name: 'Bricks', unitPrice: 8, unit: 'piece' },
  { id: '4', name: 'Sand', unitPrice: 50, unit: 'cft' },
  { id: '5', name: 'Aggregate', unitPrice: 45, unit: 'cft' },
  { id: '6', name: 'Tiles', unitPrice: 55, unit: 'sqft' },
];

const INITIAL_SUPPLIERS: Supplier[] = [
  { id: '1', name: 'ABC Building Materials' },
  { id: '2', name: 'XYZ Cement Works' },
  { id: '3', name: 'Steel India Ltd' },
  { id: '4', name: 'Premium Tiles Co' },
];

const INITIAL_VENDORS: Vendor[] = [
  {
    id: '1',
    name: 'Shri Krishna Steel Traders',
    contactPerson: 'Mr. Ramesh Kumar',
    phone: '9876543210',
    email: 'krishnasteel@email.com',
    address: '45, Industrial Area, Chennai',
    gstNumber: '33AAACT1234A1Z5',
    materials: [
      { category: 'steel', name: 'TMT Steel Bars 8mm', unitPrice: 62, unit: 'kg' },
      { category: 'steel', name: 'TMT Steel Bars 10mm', unitPrice: 64, unit: 'kg' },
      { category: 'steel', name: 'TMT Steel Bars 12mm', unitPrice: 65, unit: 'kg' },
    ],
    notes: 'Reliable supplier, delivery within 2 days',
    createdAt: '2024-01-15',
  },
  {
    id: '2',
    name: 'Ganesh Sand & Aggregates',
    contactPerson: 'Mr. Venkat Rao',
    phone: '9845123456',
    email: 'ganeshsand@email.com',
    address: '23, River Side Road, Coimbatore',
    gstNumber: '33BBACT5678B2Z6',
    materials: [
      { category: 'm_sand', name: 'M-Sand (Manufactured Sand)', unitPrice: 55, unit: 'cft' },
      { category: 'p_sand', name: 'P-Sand (Plastering Sand)', unitPrice: 48, unit: 'cft' },
      { category: 'aggregate', name: '20mm Aggregate', unitPrice: 42, unit: 'cft' },
      { category: 'aggregate', name: '40mm Aggregate', unitPrice: 38, unit: 'cft' },
    ],
    notes: 'Bulk orders get 5% discount',
    createdAt: '2024-02-20',
  },
  {
    id: '3',
    name: 'Lakshmi Cement Distributors',
    contactPerson: 'Mrs. Lakshmi Devi',
    phone: '9988776655',
    address: '78, Main Road, Madurai',
    materials: [
      { category: 'cement', name: 'OPC 53 Grade Cement', unitPrice: 380, unit: 'bag' },
      { category: 'cement', name: 'PPC Cement', unitPrice: 360, unit: 'bag' },
    ],
    createdAt: '2024-03-10',
  },
];

function generatePaymentStages(clientId: string, totalAmount: number): PaymentStage[] {
  return PAYMENT_STAGES_TEMPLATE.map((stage, index) => ({
    id: `${clientId}-stage-${index}`,
    clientId,
    name: stage.name,
    amount: Math.round((stage.percentage / 100) * totalAmount),
    isPaid: false,
  }));
}

const INITIAL_PAYMENT_STAGES: PaymentStage[] = [
  ...generatePaymentStages('1', 5000000),
  ...generatePaymentStages('2', 3500000),
  ...generatePaymentStages('3', 8000000),
];

INITIAL_PAYMENT_STAGES[0].isPaid = true;
INITIAL_PAYMENT_STAGES[1].isPaid = true;

const INITIAL_MATERIAL_ORDERS: MaterialOrder[] = [
  { id: '1', date: '2024-12-15', clientId: '1', materialId: '1', supplierId: '2', quantity: 100, totalCost: 35000, paymentStatus: 'paid', stock: 45 },
  { id: '2', date: '2024-12-18', clientId: '1', materialId: '2', supplierId: '3', quantity: 500, totalCost: 32500, paymentStatus: 'paid', stock: 200 },
  { id: '3', date: '2024-12-20', clientId: '2', materialId: '3', supplierId: '1', quantity: 5000, totalCost: 40000, paymentStatus: 'pending', stock: 3500 },
  { id: '4', date: '2024-12-22', clientId: '1', materialId: '4', supplierId: '1', quantity: 200, totalCost: 10000, paymentStatus: 'paid', stock: 15 },
];

function generateInitialAttendance(): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  
  INITIAL_EMPLOYEES.forEach(emp => {
    for (let day = 1; day <= today.getDate(); day++) {
      const date = new Date(currentYear, currentMonth, day);
      const dateStr = date.toISOString().split('T')[0];
      const isSunday = date.getDay() === 0;
      const isPresent = !isSunday && Math.random() > 0.15;
      
      records.push({
        date: dateStr,
        employeeId: emp.id,
        status: isPresent ? 'present' : 'absent',
      });
    }
  });
  
  return records;
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [projectFiles, setProjectFiles] = useState<ProjectFile[]>([]);
  const [paymentStages, setPaymentStages] = useState<PaymentStage[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [materialOrders, setMaterialOrders] = useState<MaterialOrder[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [
        storedEmployees,
        storedAttendance,
        storedClients,
        storedFiles,
        storedStages,
        storedTransactions,
        storedAppointments,
        storedOrders,
        storedVendors,
      ] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.employees),
        AsyncStorage.getItem(STORAGE_KEYS.attendance),
        AsyncStorage.getItem(STORAGE_KEYS.clients),
        AsyncStorage.getItem(STORAGE_KEYS.projectFiles),
        AsyncStorage.getItem(STORAGE_KEYS.paymentStages),
        AsyncStorage.getItem(STORAGE_KEYS.transactions),
        AsyncStorage.getItem(STORAGE_KEYS.appointments),
        AsyncStorage.getItem(STORAGE_KEYS.materialOrders),
        AsyncStorage.getItem(STORAGE_KEYS.vendors),
      ]);

      setEmployees(storedEmployees ? JSON.parse(storedEmployees) : INITIAL_EMPLOYEES);
      setAttendance(storedAttendance ? JSON.parse(storedAttendance) : generateInitialAttendance());
      setClients(storedClients ? JSON.parse(storedClients) : INITIAL_CLIENTS);
      setProjectFiles(storedFiles ? JSON.parse(storedFiles) : []);
      setPaymentStages(storedStages ? JSON.parse(storedStages) : INITIAL_PAYMENT_STAGES);
      setTransactions(storedTransactions ? JSON.parse(storedTransactions) : []);
      setAppointments(storedAppointments ? JSON.parse(storedAppointments) : []);
      setMaterialOrders(storedOrders ? JSON.parse(storedOrders) : INITIAL_MATERIAL_ORDERS);
      setVendors(storedVendors ? JSON.parse(storedVendors) : INITIAL_VENDORS);
    } catch (error) {
      console.error('Failed to load data:', error);
      setEmployees(INITIAL_EMPLOYEES);
      setAttendance(generateInitialAttendance());
      setClients(INITIAL_CLIENTS);
      setPaymentStages(INITIAL_PAYMENT_STAGES);
      setMaterialOrders(INITIAL_MATERIAL_ORDERS);
      setVendors(INITIAL_VENDORS);
    } finally {
      setIsLoading(false);
    }
  };

  const saveToStorage = async (key: string, data: unknown) => {
    await AsyncStorage.setItem(key, JSON.stringify(data));
  };

  const addEmployee = async (employee: Employee) => {
    const updated = [...employees, employee];
    setEmployees(updated);
    await saveToStorage(STORAGE_KEYS.employees, updated);
  };

  const updateEmployee = async (employee: Employee) => {
    const updated = employees.map(e => e.id === employee.id ? employee : e);
    setEmployees(updated);
    await saveToStorage(STORAGE_KEYS.employees, updated);
  };

  const deleteEmployee = async (employeeId: string) => {
    const updated = employees.filter(e => e.id !== employeeId);
    setEmployees(updated);
    await saveToStorage(STORAGE_KEYS.employees, updated);
    const updatedAttendance = attendance.filter(a => a.employeeId !== employeeId);
    setAttendance(updatedAttendance);
    await saveToStorage(STORAGE_KEYS.attendance, updatedAttendance);
  };

  const markAttendance = async (employeeId: string, date: string, status: 'present' | 'absent') => {
    const existingIndex = attendance.findIndex(a => a.employeeId === employeeId && a.date === date);
    let updated: AttendanceRecord[];
    
    if (existingIndex >= 0) {
      updated = [...attendance];
      updated[existingIndex] = { ...updated[existingIndex], status };
    } else {
      updated = [...attendance, { date, employeeId, status }];
    }
    
    setAttendance(updated);
    await saveToStorage(STORAGE_KEYS.attendance, updated);
  };

  const deleteAttendance = async (employeeId: string, date: string) => {
    const updated = attendance.filter(a => !(a.employeeId === employeeId && a.date === date));
    setAttendance(updated);
    await saveToStorage(STORAGE_KEYS.attendance, updated);
  };

  const deleteClient = async (clientId: string) => {
    const updatedClients = clients.filter(c => c.id !== clientId);
    setClients(updatedClients);
    await saveToStorage(STORAGE_KEYS.clients, updatedClients);
    const updatedStages = paymentStages.filter(s => s.clientId !== clientId);
    setPaymentStages(updatedStages);
    await saveToStorage(STORAGE_KEYS.paymentStages, updatedStages);
    const updatedFiles = projectFiles.filter(f => f.clientId !== clientId);
    setProjectFiles(updatedFiles);
    await saveToStorage(STORAGE_KEYS.projectFiles, updatedFiles);
    const updatedTransactions = transactions.filter(t => t.clientId !== clientId);
    setTransactions(updatedTransactions);
    await saveToStorage(STORAGE_KEYS.transactions, updatedTransactions);
    const updatedAppointments = appointments.filter(a => a.clientId !== clientId);
    setAppointments(updatedAppointments);
    await saveToStorage(STORAGE_KEYS.appointments, updatedAppointments);
  };

  const addClient = async (client: Client, customStages?: { name: string; amount: number }[]) => {
    const updated = [...clients, client];
    setClients(updated);
    await saveToStorage(STORAGE_KEYS.clients, updated);
    
    let newStages: PaymentStage[];
    if (customStages && customStages.length > 0) {
      newStages = customStages.map((stage, index) => ({
        id: `${client.id}-stage-${index + 1}`,
        clientId: client.id,
        name: stage.name,
        amount: stage.amount,
        isPaid: false,
      }));
    } else {
      const totalAmount = client.totalAmount || 5000000;
      newStages = generatePaymentStages(client.id, totalAmount);
    }
    const updatedStages = [...paymentStages, ...newStages];
    setPaymentStages(updatedStages);
    await saveToStorage(STORAGE_KEYS.paymentStages, updatedStages);
  };

  const addProjectFile = async (file: ProjectFile) => {
    const updated = [...projectFiles, file];
    setProjectFiles(updated);
    await saveToStorage(STORAGE_KEYS.projectFiles, updated);
  };

  const deleteProjectFile = async (fileId: string) => {
    const updated = projectFiles.filter(f => f.id !== fileId);
    setProjectFiles(updated);
    await saveToStorage(STORAGE_KEYS.projectFiles, updated);
  };

  const updatePaymentStage = async (stage: PaymentStage) => {
    const updated = paymentStages.map(s => s.id === stage.id ? stage : s);
    setPaymentStages(updated);
    await saveToStorage(STORAGE_KEYS.paymentStages, updated);
  };

  const addPaymentStage = async (stage: PaymentStage) => {
    const updated = [...paymentStages, stage];
    setPaymentStages(updated);
    await saveToStorage(STORAGE_KEYS.paymentStages, updated);
  };

  const deletePaymentStage = async (stageId: string) => {
    const updated = paymentStages.filter(s => s.id !== stageId);
    setPaymentStages(updated);
    await saveToStorage(STORAGE_KEYS.paymentStages, updated);
  };

  const addTransaction = async (transaction: Transaction) => {
    const updated = [...transactions, transaction];
    setTransactions(updated);
    await saveToStorage(STORAGE_KEYS.transactions, updated);
  };

  const addAppointment = async (appointment: Appointment) => {
    const updated = [...appointments, appointment];
    setAppointments(updated);
    await saveToStorage(STORAGE_KEYS.appointments, updated);
  };

  const addMaterialOrder = async (order: MaterialOrder) => {
    const updated = [...materialOrders, order];
    setMaterialOrders(updated);
    await saveToStorage(STORAGE_KEYS.materialOrders, updated);
  };

  const updateMaterialOrder = async (order: MaterialOrder) => {
    const updated = materialOrders.map(o => o.id === order.id ? order : o);
    setMaterialOrders(updated);
    await saveToStorage(STORAGE_KEYS.materialOrders, updated);
  };

  const deleteMaterialOrder = async (orderId: string) => {
    const updated = materialOrders.filter(o => o.id !== orderId);
    setMaterialOrders(updated);
    await saveToStorage(STORAGE_KEYS.materialOrders, updated);
  };

  const addVendor = async (vendor: Vendor) => {
    const updated = [...vendors, vendor];
    setVendors(updated);
    await saveToStorage(STORAGE_KEYS.vendors, updated);
  };

  const updateVendor = async (vendor: Vendor) => {
    const updated = vendors.map(v => v.id === vendor.id ? vendor : v);
    setVendors(updated);
    await saveToStorage(STORAGE_KEYS.vendors, updated);
  };

  const deleteVendor = async (vendorId: string) => {
    const updated = vendors.filter(v => v.id !== vendorId);
    setVendors(updated);
    await saveToStorage(STORAGE_KEYS.vendors, updated);
  };

  return (
    <DataContext.Provider
      value={{
        employees,
        attendance,
        clients,
        projectFiles,
        paymentStages,
        transactions,
        appointments,
        materials: INITIAL_MATERIALS,
        suppliers: INITIAL_SUPPLIERS,
        materialOrders,
        vendors,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        markAttendance,
        deleteAttendance,
        deleteClient,
        addClient,
        addProjectFile,
        deleteProjectFile,
        updatePaymentStage,
        addPaymentStage,
        deletePaymentStage,
        addTransaction,
        addAppointment,
        addMaterialOrder,
        updateMaterialOrder,
        deleteMaterialOrder,
        addVendor,
        updateVendor,
        deleteVendor,
        isLoading,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
