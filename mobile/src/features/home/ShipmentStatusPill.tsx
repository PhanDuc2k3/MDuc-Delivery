import { Text } from 'react-native';

import { type ShipmentStatus, shipmentStatuses } from './homePreview';
import { styles } from './homeStyles';

export function ShipmentStatusPill({ status }: { status: ShipmentStatus }) {
  const { background, color, label } = shipmentStatuses[status];
  return <Text style={[styles.status, { backgroundColor: background, color }]}>{label}</Text>;
}
