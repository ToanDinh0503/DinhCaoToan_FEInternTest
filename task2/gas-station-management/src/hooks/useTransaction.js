import { useState, useCallback } from "react";

// Custom hook để quản lý transaction
export const useTransaction = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Thêm giao dịch mới
  const addTransaction = useCallback(async (transactionData) => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const newTransaction = {
        id: Date.now().toString(),
        ...transactionData,
        created_at: new Date().toISOString(),
      };

      setTransactions((prev) => [newTransaction, ...prev]);
      return { success: true, data: newTransaction };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Cập nhật giao dịch
  const updateTransaction = useCallback(async (id, updateData) => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setTransactions((prev) =>
        prev.map((transaction) =>
          transaction.id === id
            ? {
                ...transaction,
                ...updateData,
                updated_at: new Date().toISOString(),
              }
            : transaction
        )
      );

      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Xóa giao dịch
  const deleteTransaction = useCallback(async (id) => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      setTransactions((prev) =>
        prev.filter((transaction) => transaction.id !== id)
      );
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Lấy danh sách giao dịch
  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock data
      const mockTransactions = [
        {
          id: "1",
          thoi_gian: new Date(),
          so_luong: 10.5,
          tru: "1",
          doanh_thu: 262500,
          don_gia: 25000,
          created_at: new Date().toISOString(),
        },
      ];

      setTransactions(mockTransactions);
      return { success: true, data: mockTransactions };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    transactions,
    loading,
    error,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    fetchTransactions,
  };
};
