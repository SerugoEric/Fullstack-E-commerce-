export const normalizeArray = (data) => {
  if (!data) return [];

  if (Array.isArray(data)) return data;

  if (typeof data === 'object' && data !== null) {
    if (Array.isArray(data.results)) return data.results;
    if (Array.isArray(data.data)) return data.data;
    if (Array.isArray(data.items)) return data.items;
  }

  return [];
};

export const toNumber = (value, defaultValue = 0) => {
  if (typeof value === 'number' && !isNaN(value)) return value;
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    if (!isNaN(parsed)) return parsed;
  }
  return defaultValue;
};

export const formatPrice = (value, decimals = 2) => {
  const num = toNumber(value);
  return num.toFixed(decimals);
};

export const normalizeCart = (cart) => {
  if (!cart || typeof cart !== 'object') return null;

  return {
    ...cart,
    items: normalizeArray(cart.items),
  };
};