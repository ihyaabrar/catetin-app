import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

export type TransactionType = 'income' | 'expense' | 'transfer';
export type WalletType = 'cash' | 'bank' | 'ewallet';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  avatar?: string;
  createdAt: string;
}

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  balance: number;
  color: string;
  icon: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  type: 'income' | 'expense';
  color: string;
}

export interface Transaction {
  id: string;
  walletId: string;
  categoryId: string;
  amount: number;
  note: string;
  date: string;
  type: TransactionType;
  toWalletId?: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  limit: number;
  month: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  icon: string;
  color: string;
  deadline?: string;
}

// Per-user data stored separately
export interface UserData {
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1',  name: 'Makanan',    icon: 'utensils',       type: 'expense', color: '#f97316' },
  { id: 'cat-2',  name: 'Transport',  icon: 'car',            type: 'expense', color: '#3b82f6' },
  { id: 'cat-3',  name: 'Belanja',    icon: 'shopping-bag',   type: 'expense', color: '#ec4899' },
  { id: 'cat-4',  name: 'Tagihan',    icon: 'zap',            type: 'expense', color: '#eab308' },
  { id: 'cat-5',  name: 'Hiburan',    icon: 'gamepad-2',      type: 'expense', color: '#8b5cf6' },
  { id: 'cat-6',  name: 'Kesehatan',  icon: 'heart-pulse',    type: 'expense', color: '#ef4444' },
  { id: 'cat-7',  name: 'Pendidikan', icon: 'book-open',      type: 'expense', color: '#06b6d4' },
  { id: 'cat-8',  name: 'Lainnya',    icon: 'more-horizontal',type: 'expense', color: '#94a3b8' },
  { id: 'cat-13', name: 'Tabungan',   icon: 'piggy-bank',     type: 'expense', color: '#6366f1' },
  { id: 'cat-9',  name: 'Gaji',       icon: 'briefcase',      type: 'income',  color: '#10b981' },
  { id: 'cat-10', name: 'Freelance',  icon: 'laptop',         type: 'income',  color: '#6366f1' },
  { id: 'cat-11', name: 'Investasi',  icon: 'trending-up',    type: 'income',  color: '#059669' },
  { id: 'cat-12', name: 'Hadiah',     icon: 'gift',           type: 'income',  color: '#f43f5e' },
];

const DEFAULT_WALLETS: Wallet[] = [
  { id: 'wallet-1', name: 'Kas',      type: 'cash',    balance: 0, color: '#10b981', icon: 'wallet'     },
  { id: 'wallet-2', name: 'Bank',     type: 'bank',    balance: 0, color: '#3b82f6', icon: 'landmark'   },
  { id: 'wallet-3', name: 'E-Wallet', type: 'ewallet', balance: 0, color: '#8b5cf6', icon: 'smartphone' },
];

// Simple hash for password (not cryptographic, but better than plain text)
const hashPassword = (password: string): string => {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `h_${Math.abs(hash).toString(36)}_${password.length}`;
};

interface AppState {
  // Auth
  isLoggedIn: boolean;
  currentUser: User | null;
  users: User[];

  // App state
  appScreen: 'splash' | 'auth' | 'main';
  activeTab: 'home' | 'transactions' | 'reports' | 'settings';
  showAddTransaction: boolean;

  // Per-user data (keyed by userId)
  userData: Record<string, UserData>;

  // Active user's data (derived from userData[currentUser.id])
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];

  // Actions - Auth
  register: (name: string, email: string, password: string) => { success: boolean; error?: string };
  login: (email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  updateUser: (data: Partial<Pick<User, 'name' | 'email' | 'avatar'>>, newPassword?: string, currentPassword?: string) => { success: boolean; error?: string };
  setAppScreen: (screen: 'splash' | 'auth' | 'main') => void;

  // Actions - Navigation
  setActiveTab: (tab: 'home' | 'transactions' | 'reports' | 'settings') => void;
  setShowAddTransaction: (show: boolean) => void;

  // Actions - Wallets
  addWallet: (wallet: Omit<Wallet, 'id'>) => { success: boolean; error?: string };
  updateWallet: (id: string, wallet: Partial<Wallet>) => void;
  deleteWallet: (id: string) => { success: boolean; error?: string };

  // Actions - Categories
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => { success: boolean; error?: string };

  // Actions - Transactions
  addTransaction: (transaction: Omit<Transaction, 'id'>) => { success: boolean; error?: string };
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  // Actions - Budgets
  addBudget: (budget: Omit<Budget, 'id'>) => { success: boolean; error?: string };
  updateBudget: (id: string, budget: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;

  // Actions - Goals
  addGoal: (goal: Omit<Goal, 'id'>) => { success: boolean; error?: string };
  updateGoal: (id: string, goal: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  addToGoal: (id: string, amount: number, walletId?: string) => { success: boolean; error?: string };

  // Computed
  getTotalBalance: () => number;
  getMonthlyIncome: (month?: string) => number;
  getMonthlyExpense: (month?: string) => number;
  getCategorySpending: (categoryId: string, month?: string) => number;

  // Internal helper
  _syncUserData: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      isLoggedIn: false,
      currentUser: null,
      users: [],
      appScreen: 'splash',
      activeTab: 'home',
      showAddTransaction: false,
      userData: {},
      wallets: DEFAULT_WALLETS,
      categories: DEFAULT_CATEGORIES,
      transactions: [],
      budgets: [],
      goals: [],

      _syncUserData: () => {
        const { currentUser, userData } = get();
        if (!currentUser) return;
        const ud = userData[currentUser.id];
        if (ud) {
          set({
            wallets: ud.wallets,
            categories: ud.categories,
            transactions: ud.transactions,
            budgets: ud.budgets,
            goals: ud.goals,
          });
        }
      },

      // Auth actions
      register: (name, email, password) => {
        const { users } = get();
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          return { success: false, error: 'Format email tidak valid' };
        }
        if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
          return { success: false, error: 'Email sudah terdaftar' };
        }
        const newUser: User = {
          id: uuidv4(),
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password: hashPassword(password),
          createdAt: new Date().toISOString(),
        };
        const newUserData: UserData = {
          wallets: DEFAULT_WALLETS.map(w => ({ ...w, id: uuidv4() })),
          categories: DEFAULT_CATEGORIES,
          transactions: [],
          budgets: [],
          goals: [],
        };
        set(state => ({
          users: [...state.users, newUser],
          currentUser: newUser,
          isLoggedIn: true,
          appScreen: 'main',
          userData: { ...state.userData, [newUser.id]: newUserData },
          wallets: newUserData.wallets,
          categories: newUserData.categories,
          transactions: [],
          budgets: [],
          goals: [],
        }));
        return { success: true };
      },

      login: (email, password) => {
        const { users, userData } = get();
        const hashed = hashPassword(password);
        const user = users.find(
          u => u.email.toLowerCase() === email.trim().toLowerCase() &&
               (u.password === hashed || u.password === password)
        );
        if (!user) {
          return { success: false, error: 'Email atau password salah' };
        }
        const ud = userData[user.id];
        // Ensure cat-13 (Tabungan) exists for existing users
        const cats = ud?.categories ?? DEFAULT_CATEGORIES;
        const catsWithSavings = cats.find(c => c.id === 'cat-13')
          ? cats
          : [...cats, { id: 'cat-13', name: 'Tabungan', icon: 'piggy-bank', type: 'expense' as const, color: '#6366f1' }];
        set({
          currentUser: user,
          isLoggedIn: true,
          appScreen: 'main',
          wallets: ud?.wallets ?? DEFAULT_WALLETS.map(w => ({ ...w, id: uuidv4() })),
          categories: catsWithSavings,
          transactions: ud?.transactions ?? [],
          budgets: ud?.budgets ?? [],
          goals: ud?.goals ?? [],
        });
        return { success: true };
      },

      logout: () => {
        set({
          isLoggedIn: false,
          currentUser: null,
          appScreen: 'auth',
          activeTab: 'home',
          wallets: DEFAULT_WALLETS,
          categories: DEFAULT_CATEGORIES,
          transactions: [],
          budgets: [],
          goals: [],
        });
      },

      updateUser: (data, newPassword, currentPassword) => {
        const { currentUser, users } = get();
        if (!currentUser) return { success: false, error: 'Tidak ada user yang login' };
        if (newPassword) {
          const hashed = hashPassword(currentPassword || '');
          if (currentUser.password !== hashed && currentUser.password !== currentPassword) {
            return { success: false, error: 'Password lama tidak sesuai' };
          }
          if (newPassword.length < 6) return { success: false, error: 'Password baru minimal 6 karakter' };
        }
        if (data.email && data.email !== currentUser.email) {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(data.email)) return { success: false, error: 'Format email tidak valid' };
          if (users.find(u => u.id !== currentUser.id && u.email.toLowerCase() === data.email!.toLowerCase())) {
            return { success: false, error: 'Email sudah digunakan' };
          }
        }
        const updated: User = {
          ...currentUser,
          ...data,
          ...(newPassword ? { password: hashPassword(newPassword) } : {}),
        };
        set(state => ({
          currentUser: updated,
          users: state.users.map(u => u.id === updated.id ? updated : u),
        }));
        return { success: true };
      },

      setAppScreen: (screen) => set({ appScreen: screen }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setShowAddTransaction: (show) => set({ showAddTransaction: show }),

      // Wallet actions
      addWallet: (wallet) => {
        const { wallets, currentUser } = get();
        if (!wallet.name.trim()) return { success: false, error: 'Nama dompet tidak boleh kosong' };
        if (wallets.find(w => w.name.toLowerCase() === wallet.name.trim().toLowerCase())) {
          return { success: false, error: 'Nama dompet sudah ada' };
        }
        const newWallet = { ...wallet, name: wallet.name.trim(), id: uuidv4() };
        const newWallets = [...wallets, newWallet];
        set(state => ({
          wallets: newWallets,
          userData: currentUser ? {
            ...state.userData,
            [currentUser.id]: { ...state.userData[currentUser.id], wallets: newWallets },
          } : state.userData,
        }));
        return { success: true };
      },

      updateWallet: (id, wallet) => {
        const { currentUser } = get();
        set(state => {
          const newWallets = state.wallets.map(w => w.id === id ? { ...w, ...wallet } : w);
          return {
            wallets: newWallets,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: { ...state.userData[currentUser.id], wallets: newWallets },
            } : state.userData,
          };
        });
      },

      deleteWallet: (id) => {
        const { transactions, wallets, currentUser } = get();
        if (wallets.length <= 1) return { success: false, error: 'Minimal harus ada 1 dompet' };
        const hasTransactions = transactions.some(t => t.walletId === id || t.toWalletId === id);
        if (hasTransactions) return { success: false, error: 'Dompet masih memiliki transaksi' };
        set(state => {
          const newWallets = state.wallets.filter(w => w.id !== id);
          return {
            wallets: newWallets,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: { ...state.userData[currentUser.id], wallets: newWallets },
            } : state.userData,
          };
        });
        return { success: true };
      },

      // Category actions
      addCategory: (category) => {
        const { currentUser } = get();
        set(state => {
          const newCategories = [...state.categories, { ...category, id: uuidv4() }];
          return {
            categories: newCategories,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: { ...state.userData[currentUser.id], categories: newCategories },
            } : state.userData,
          };
        });
      },

      updateCategory: (id, category) => {
        const { currentUser } = get();
        set(state => {
          const newCategories = state.categories.map(c => c.id === id ? { ...c, ...category } : c);
          return {
            categories: newCategories,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: { ...state.userData[currentUser.id], categories: newCategories },
            } : state.userData,
          };
        });
      },

      deleteCategory: (id) => {
        const { transactions, currentUser } = get();
        const hasTransactions = transactions.some(t => t.categoryId === id)
        if (hasTransactions) return { success: false, error: 'Kategori masih digunakan di transaksi' };
        set(state => {
          const newCategories = state.categories.filter(c => c.id !== id);
          return {
            categories: newCategories,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: { ...state.userData[currentUser.id], categories: newCategories },
            } : state.userData,
          };
        });
        return { success: true };
      },

      // Transaction actions
      addTransaction: (transaction) => {
        const { wallets, currentUser } = get();
        if (transaction.amount <= 0) return { success: false, error: 'Jumlah harus lebih dari 0' };

        // Validate date not in future — use local date to avoid timezone issues
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        const txDate = new Date(transaction.date);
        if (txDate > today) return { success: false, error: 'Tanggal tidak boleh di masa depan' };

        // Validate transfer: from !== to
        if (transaction.type === 'transfer') {
          if (!transaction.toWalletId) return { success: false, error: 'Pilih dompet tujuan' };
          if (transaction.walletId === transaction.toWalletId) {
            return { success: false, error: 'Dompet asal dan tujuan tidak boleh sama' };
          }
        }

        // Validate sufficient balance for expense and transfer
        if (transaction.type === 'expense' || transaction.type === 'transfer') {
          const fromWallet = wallets.find(w => w.id === transaction.walletId);
          if (fromWallet && fromWallet.balance < transaction.amount) {
            return { success: false, error: `Saldo ${fromWallet.name} tidak cukup` };
          }
        }

        const newTx: Transaction = { ...transaction, id: uuidv4() };
        set(state => {
          const updatedWallets = state.wallets.map(w => {
            if (transaction.type === 'income' && w.id === transaction.walletId) {
              return { ...w, balance: w.balance + transaction.amount };
            }
            if (transaction.type === 'expense' && w.id === transaction.walletId) {
              return { ...w, balance: w.balance - transaction.amount };
            }
            if (transaction.type === 'transfer') {
              if (w.id === transaction.walletId)   return { ...w, balance: w.balance - transaction.amount };
              if (w.id === transaction.toWalletId) return { ...w, balance: w.balance + transaction.amount };
            }
            return w;
          });
          const newTransactions = [newTx, ...state.transactions];
          return {
            transactions: newTransactions,
            wallets: updatedWallets,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: {
                ...state.userData[currentUser.id],
                transactions: newTransactions,
                wallets: updatedWallets,
              },
            } : state.userData,
          };
        });
        return { success: true };
      },

      updateTransaction: (id, transaction) => {
        const { currentUser } = get();
        set(state => {
          const newTransactions = state.transactions.map(t => t.id === id ? { ...t, ...transaction } : t);
          return {
            transactions: newTransactions,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: { ...state.userData[currentUser.id], transactions: newTransactions },
            } : state.userData,
          };
        });
      },

      deleteTransaction: (id) => {
        const { currentUser } = get();
        const tx = get().transactions.find(t => t.id === id);
        if (!tx) return;
        set(state => {
          const updatedWallets = state.wallets.map(w => {
            if (tx.type === 'income'   && w.id === tx.walletId)   return { ...w, balance: w.balance - tx.amount };
            if (tx.type === 'expense'  && w.id === tx.walletId)   return { ...w, balance: w.balance + tx.amount };
            if (tx.type === 'transfer') {
              if (w.id === tx.walletId)   return { ...w, balance: w.balance + tx.amount };
              if (w.id === tx.toWalletId) return { ...w, balance: w.balance - tx.amount };
            }
            return w;
          });
          const newTransactions = state.transactions.filter(t => t.id !== id);
          return {
            transactions: newTransactions,
            wallets: updatedWallets,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: {
                ...state.userData[currentUser.id],
                transactions: newTransactions,
                wallets: updatedWallets,
              },
            } : state.userData,
          };
        });
      },

      // Budget actions
      addBudget: (budget) => {
        const { budgets, currentUser } = get();
        if (budget.limit <= 0) return { success: false, error: 'Limit budget harus lebih dari 0' };
        const duplicate = budgets.find(b => b.categoryId === budget.categoryId && b.month === budget.month);
        if (duplicate) return { success: false, error: 'Budget untuk kategori ini sudah ada di bulan ini' };
        set(state => {
          const newBudgets = [...state.budgets, { ...budget, id: uuidv4() }];
          return {
            budgets: newBudgets,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: { ...state.userData[currentUser.id], budgets: newBudgets },
            } : state.userData,
          };
        });
        return { success: true };
      },

      updateBudget: (id, budget) => {
        const { currentUser } = get();
        set(state => {
          const newBudgets = state.budgets.map(b => b.id === id ? { ...b, ...budget } : b);
          return {
            budgets: newBudgets,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: { ...state.userData[currentUser.id], budgets: newBudgets },
            } : state.userData,
          };
        });
      },

      deleteBudget: (id) => {
        const { currentUser } = get();
        set(state => {
          const newBudgets = state.budgets.filter(b => b.id !== id);
          return {
            budgets: newBudgets,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: { ...state.userData[currentUser.id], budgets: newBudgets },
            } : state.userData,
          };
        });
      },

      // Goal actions
      addGoal: (goal) => {
        const { currentUser } = get();
        if (goal.targetAmount <= 0) return { success: false, error: 'Target harus lebih dari 0' };
        if (!goal.name.trim()) return { success: false, error: 'Nama target tidak boleh kosong' };
        set(state => {
          const newGoals = [...state.goals, { ...goal, name: goal.name.trim(), id: uuidv4() }];
          return {
            goals: newGoals,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: { ...state.userData[currentUser.id], goals: newGoals },
            } : state.userData,
          };
        });
        return { success: true };
      },

      updateGoal: (id, goal) => {
        const { currentUser } = get();
        set(state => {
          const newGoals = state.goals.map(g => g.id === id ? { ...g, ...goal } : g);
          return {
            goals: newGoals,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: { ...state.userData[currentUser.id], goals: newGoals },
            } : state.userData,
          };
        });
      },

      deleteGoal: (id) => {
        const { currentUser } = get();
        set(state => {
          const newGoals = state.goals.filter(g => g.id !== id);
          return {
            goals: newGoals,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: { ...state.userData[currentUser.id], goals: newGoals },
            } : state.userData,
          };
        });
      },

      addToGoal: (id, amount, walletId?: string) => {
        if (amount <= 0) return { success: false, error: 'Jumlah harus lebih dari 0' };
        const { currentUser, wallets, goals, categories } = get();

        const goal = goals.find(g => g.id === id);
        if (!goal) return { success: false, error: 'Target tidak ditemukan' };

        const remaining = goal.targetAmount - goal.currentAmount;
        const actualAmount = Math.min(amount, remaining);

        // Determine wallet to deduct from
        const sourceWalletId = walletId || wallets[0]?.id;
        const sourceWallet = wallets.find(w => w.id === sourceWalletId);
        if (!sourceWallet) return { success: false, error: 'Pilih dompet sumber dana' };
        if (sourceWallet.balance < actualAmount) {
          return { success: false, error: `Saldo ${sourceWallet.name} tidak cukup` };
        }

        // Find savings category — ensure it exists
        let savingsCatId = 'cat-13';
        const existingCat = categories.find(c => c.id === 'cat-13');
        if (!existingCat) {
          // Add it on the fly if missing (for existing users)
          savingsCatId = 'cat-13';
          set(state => {
            const already = state.categories.find(c => c.id === 'cat-13');
            if (already) return state;
            const newCats = [...state.categories, { id: 'cat-13', name: 'Tabungan', icon: 'piggy-bank', type: 'expense' as const, color: '#6366f1' }];
            return {
              categories: newCats,
              userData: currentUser ? { ...state.userData, [currentUser.id]: { ...state.userData[currentUser.id], categories: newCats } } : state.userData,
            };
          });
        }

        const newTx: Transaction = {
          id: uuidv4(),
          type: 'expense',
          amount: actualAmount,
          categoryId: savingsCatId,
          walletId: sourceWalletId,
          note: `Tabungan: ${goal.name}`,
          date: new Date().toISOString(),
        };

        set(state => {
          const newGoals = state.goals.map(g =>
            g.id === id ? { ...g, currentAmount: g.currentAmount + actualAmount } : g
          );
          const updatedWallets = state.wallets.map(w =>
            w.id === sourceWalletId ? { ...w, balance: w.balance - actualAmount } : w
          );
          const newTransactions = [newTx, ...state.transactions];
          return {
            goals: newGoals,
            wallets: updatedWallets,
            transactions: newTransactions,
            userData: currentUser ? {
              ...state.userData,
              [currentUser.id]: {
                ...state.userData[currentUser.id],
                goals: newGoals,
                wallets: updatedWallets,
                transactions: newTransactions,
              },
            } : state.userData,
          };
        });
        return { success: true };
      },

      // Computed
      getTotalBalance: () => get().wallets.reduce((sum, w) => sum + w.balance, 0),

      getMonthlyIncome: (month) => {
        const m = month || new Date().toISOString().slice(0, 7);
        return get().transactions
          .filter(t => t.type === 'income' && t.date.startsWith(m))
          .reduce((sum, t) => sum + t.amount, 0);
      },

      getMonthlyExpense: (month) => {
        const m = month || new Date().toISOString().slice(0, 7);
        return get().transactions
          .filter(t => t.type === 'expense' && t.date.startsWith(m))
          .reduce((sum, t) => sum + t.amount, 0);
      },

      getCategorySpending: (categoryId, month) => {
        const m = month || new Date().toISOString().slice(0, 7);
        const cat = get().categories.find(c => c.id === categoryId);
        return get().transactions
          .filter(t => t.categoryId === categoryId && t.type === (cat?.type === 'income' ? 'income' : 'expense') && t.date.startsWith(m))
          .reduce((sum, t) => sum + t.amount, 0);
      },
    }),
    {
      name: 'catetin-storage',
      partialize: (state) => ({
        users: state.users,
        currentUser: state.currentUser,
        isLoggedIn: state.isLoggedIn,
        userData: state.userData,
        wallets: state.wallets,
        categories: state.categories,
        transactions: state.transactions,
        budgets: state.budgets,
        goals: state.goals,
      }),
    }
  )
);
