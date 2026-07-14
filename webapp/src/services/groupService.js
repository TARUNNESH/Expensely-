import { db } from '../firebase';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  serverTimestamp,
  orderBy,
  deleteDoc,
  doc
} from 'firebase/firestore';

// Create a new group
export const createGroup = async (name, members, currentUserId) => {
  try {
    const docRef = await addDoc(collection(db, 'groups'), {
      name,
      members, // array of {id, name}
      createdBy: currentUserId,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating group: ", error);
    throw error;
  }
};

// Get all groups created by or containing the user (for now just createdBy to keep it simple, 
// unless we enforce user matching. Since members are just names, we query by createdBy)
export const getGroups = async (currentUserId) => {
  try {
    const q = query(
      collection(db, 'groups'), 
      where('createdBy', '==', currentUserId)
    );
    const querySnapshot = await getDocs(q);
    
    const groups = [];
    querySnapshot.forEach((doc) => {
      groups.push({ id: doc.id, ...doc.data() });
    });
    
    return groups;
  } catch (error) {
    console.error("Error getting groups: ", error);
    throw error;
  }
};

// Add an expense to a specific group
export const addGroupExpense = async (groupId, expenseData) => {
  try {
    const groupExpensesRef = collection(db, 'groups', groupId, 'expenses');
    const docRef = await addDoc(groupExpensesRef, {
      ...expenseData,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding group expense: ", error);
    throw error;
  }
};

// Get expenses for a specific group
export const getGroupExpenses = async (groupId) => {
  try {
    const groupExpensesRef = collection(db, 'groups', groupId, 'expenses');
    // For simplicity, we just fetch them. We could order by createdAt if needed.
    const q = query(groupExpensesRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    const expenses = [];
    querySnapshot.forEach((doc) => {
      expenses.push({ id: doc.id, ...doc.data() });
    });
    
    return expenses;
  } catch (error) {
    console.error("Error getting group expenses: ", error);
    throw error;
  }
};

// Delete a group
export const deleteGroup = async (groupId) => {
  try {
    // Note: This only deletes the group document. 
    // In a production environment, you might also want to delete all expenses in the subcollection.
    await deleteDoc(doc(db, 'groups', groupId));
  } catch (error) {
    console.error("Error deleting group: ", error);
    throw error;
  }
};

// Delete a specific expense from a group
export const deleteGroupExpense = async (groupId, expenseId) => {
  try {
    await deleteDoc(doc(db, 'groups', groupId, 'expenses', expenseId));
  } catch (error) {
    console.error("Error deleting group expense: ", error);
    throw error;
  }
};
