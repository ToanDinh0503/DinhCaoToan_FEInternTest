// Calculate revenue
export const calculateRevenue = (quantity, price) => {
  const qty = parseFloat(quantity) || 0;
  const prc = parseFloat(price) || 0;
  return (qty * prc).toFixed(0);
};
