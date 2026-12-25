import { parsePositiveDecimal } from '../../utils/parsePositiveDecimal';
import { previewShipments, type PreviewShipment, type ShipmentDirection, type ShipmentStatus } from '../home/homePreview';
import { emptyContact, type OrderContact } from '../make-order/orderContact';
import { paymentMethods } from '../make-order/orderParcel';
import { type OrderReceipt } from '../make-order/orderReceipt';
import { getPreviewRates } from '../rates/ratesPreview';

export type OrderFilter = 'all' | ShipmentStatus;
export type MyOrder = { shipment: PreviewShipment; receipt?: OrderReceipt };

export function createMyOrders(now = new Date()): MyOrder[] {
  return previewShipments.map((sample, index) => {
    const createdAt = new Date(now);
    createdAt.setDate(now.getDate() - index);
    const shipment = { ...sample, createdAt };
    if (shipment.direction === 'received') return { shipment };

    const rate = getPreviewRates(parsePositiveDecimal(shipment.weight) ?? 1)[0];
    const sender: OrderContact = { ...emptyContact, name: shipment.shop, address: shipment.pickup, city: 'TP. Hồ Chí Minh', phone: '09•• ••• 001', email: 'sender@example.com' };
    const receiver: OrderContact = { ...emptyContact, name: 'Người nhận mẫu', address: shipment.destination, city: 'TP. Hồ Chí Minh', phone: '09•• ••• 002', email: 'receiver@example.com' };
    return {
      shipment: { ...shipment, deliveryEstimate: rate.delivery },
      receipt: {
        id: shipment.code.slice('MD247-'.length),
        createdAt,
        sender,
        receiver,
        parcel: { category: 'Khác', weight: shipment.weight, length: '24', width: '18', height: '12', shipping: rate.id },
        payment: paymentMethods[0],
        rate,
      },
    };
  });
}

export function orderFromReceipt(receipt: OrderReceipt): MyOrder {
  return {
    receipt,
    shipment: {
      code: `MD247-${receipt.id}`,
      shop: receipt.sender.name.trim(),
      pickup: `${receipt.sender.address.trim()}, ${receipt.sender.city.trim()}`,
      destination: `${receipt.receiver.address.trim()}, ${receipt.receiver.city.trim()}`,
      status: 'WAITING_PICKUP',
      direction: 'sent',
      createdAt: receipt.createdAt,
      weight: receipt.parcel.weight.trim(),
      deliveryEstimate: receipt.rate.delivery,
    },
  };
}

export function filterMyOrders(orders: readonly MyOrder[], direction: ShipmentDirection, filter: OrderFilter, query: string) {
  const code = query.trim().toUpperCase();
  return orders.filter(({ shipment }) => shipment.direction === direction
    && (filter === 'all' || shipment.status === filter)
    && shipment.code.includes(code));
}
