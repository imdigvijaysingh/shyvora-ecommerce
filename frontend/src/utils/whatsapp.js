export function formatINR(amount) {
  return Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function normalizeWhatsAppDigits(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppUrl(phone, message) {
  const digits = normalizeWhatsAppDigits(phone);
  const encoded = encodeURIComponent(message);
  return digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export function buildGuestTrackMessage(order, origin = '') {
  const itemsCount = (order.orderItems || []).reduce(
    (sum, item) => sum + Number(item.qty || item.quantity || 1),
    0
  );
  const trackUrl = origin ? `\nTrack Link: ${origin}/track?orderId=${order.orderNumber}` : '';
  return [
    `Hi Shyvora Support! Please share live tracking updates for my order.`,
    `Order ID: #${order.orderNumber}`,
    `Name: ${order.customerName}`,
    `Items: ${itemsCount}`,
    `Status: ${order.status || 'Placed'}`,
    `Total Paid (incl. 18% GST): ₹${formatINR(order.totalPrice)}`,
  ].join('\n') + trackUrl;
}

export function buildAdminStatusWhatsAppMessage(order, origin = '') {
  const noteText = order.trackingNote ? `\nNote: ${order.trackingNote}` : '';
  const trackLink = origin ? `\nTrack online: ${origin}/track?orderId=${order.orderNumber}` : '';
  return (
    `Hi ${order.customerName}, here is an update on your Shyvora order #${order.orderNumber}:\n` +
    `Current Status: *${order.status}*${noteText}\n` +
    `Order Total (incl. 18% GST): ₹${formatINR(order.totalPrice)}${trackLink}`
  );
}
