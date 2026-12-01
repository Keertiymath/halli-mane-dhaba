async function req(path, body) {
  const res = await fetch('/api' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const createOrder = (payload) => req('/orders', payload);
export const verifyPayment = (payload) => req('/payments/verify', payload);
export const confirmCod = (orderId) => req('/payments/cod', { orderId });
export const getOrder = (orderId) => req('/orders/' + orderId);
export const getHealth = () => req('/health');
