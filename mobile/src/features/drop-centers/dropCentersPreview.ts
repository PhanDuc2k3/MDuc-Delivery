export type MapPoint = readonly [x: number, y: number];

export type DropCenter = {
  id: string;
  name: string;
  address: string;
  distance: string;
  hours: string;
  phone: string;
  routeFromJunction: readonly MapPoint[];
};

export const previewLocation: MapPoint = [51, 74];
const lowerJunction: MapPoint = [43, 60];
const centralJunction: MapPoint = [33, 43];
const northJunction: MapPoint = [59, 30];
const upperBend: MapPoint = [67, 16];

export const dropCenters: readonly DropCenter[] = [
  { id: 'nguyen-hue', name: 'Điểm gửi Nguyễn Huệ', address: '18 Nguyễn Huệ, TP. Hồ Chí Minh', distance: '1,2 km', hours: '08:00–18:00', phone: '028 7300 01xx', routeFromJunction: [[37, 65], [16, 69]] },
  { id: 'le-loi', name: 'Điểm gửi Lê Lợi', address: '32 Lê Lợi, TP. Hồ Chí Minh', distance: '1,6 km', hours: '08:00–19:00', phone: '028 7300 02xx', routeFromJunction: [[58, 54], [69, 44]] },
  { id: 'ham-nghi', name: 'Điểm gửi Hàm Nghi', address: '24 Hàm Nghi, TP. Hồ Chí Minh', distance: '2,1 km', hours: '08:30–18:30', phone: '028 7300 03xx', routeFromJunction: [centralJunction, [20, 48]] },
  { id: 'hai-ba-trung', name: 'Điểm gửi Hai Bà Trưng', address: '65 Hai Bà Trưng, TP. Hồ Chí Minh', distance: '2,3 km', hours: '09:00–17:00', phone: '028 7300 04xx', routeFromJunction: [centralJunction, northJunction, upperBend, [42, 13]] },
  { id: 'le-thanh-ton', name: 'Điểm gửi Lê Thánh Tôn', address: '80 Lê Thánh Tôn, TP. Hồ Chí Minh', distance: '2,7 km', hours: '08:00–18:00', phone: '028 7300 05xx', routeFromJunction: [centralJunction, northJunction, [74, 28], [85, 23]] },
  { id: 'ton-duc-thang', name: 'Điểm gửi Tôn Đức Thắng', address: '12 Tôn Đức Thắng, TP. Hồ Chí Minh', distance: '3,0 km', hours: '09:00–18:00', phone: '028 7300 06xx', routeFromJunction: [[66, 63], [74, 73], [79, 83]] },
];

export function getCenterPoint(center: DropCenter) {
  return center.routeFromJunction[center.routeFromJunction.length - 1];
}

export function getRoute(center: DropCenter) {
  return [previewLocation, lowerJunction, ...center.routeFromJunction];
}

export function searchDropCenters(query: string) {
  const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const words = normalize(query).trim().split(/\s+/);
  return dropCenters.filter(({ name, address }) => {
    const searchable = normalize(`${name} ${address}`);
    return words.every((word) => searchable.includes(word));
  });
}

export const majorStreets: readonly (readonly MapPoint[])[] = [
  [[-4, 17], [13, 12], [42, 13], upperBend, [105, 19]],
  [[5, -4], [13, 12], [20, 30], centralJunction, lowerJunction, previewLocation, [60, 92], [66, 104]],
  [[-3, 54], [20, 48], centralJunction, northJunction, [74, 28], [85, 23], [104, 14]],
  [[-4, 76], [16, 69], [37, 65], lowerJunction, [58, 54], [69, 44], [80, 32], [95, -3]],
  [[81, -4], upperBend, northJunction, [50, 46], lowerJunction, [66, 63], [74, 73], [79, 83], [87, 104]],
  [[-6, 96], [20, 91], [39, 90], [60, 92], [79, 83], [104, 74]],
  [[16, 104], [28, 80], [37, 65], [47, 54], [55, 45], [61, 41], [69, 44], [103, 57]],
  [[1, -4], [13, 12], [6, 27], [0, 40]],
];

export const sideStreets: readonly (readonly MapPoint[])[] = [
  [[-3, 6], [13, 3], [43, 6], [73, 9], [103, 8]], [[20, -2], [23, 13], [30, 33], [43, 46]],
  [[34, -3], [34, 13], [38, 26], [46, 37]], [[53, -3], [51, 14], [46, 28], [38, 40]],
  [[-3, 27], [14, 22], [29, 21], [46, 28], [62, 24]], [[-3, 37], [20, 30], [38, 26]],
  [[-3, 44], [12, 39], [20, 30]], [[73, -2], [69, 11], [77, 17], [81, 25]],
  [[95, 6], [93, 17], [91, 28], [103, 35]], [[64, 34], [80, 32], [104, 43]],
  [[-2, 62], [14, 60], [24, 56], [38, 53], [50, 46]], [[3, 49], [8, 61], [16, 69], [20, 91]],
  [[20, 48], [25, 64], [28, 80], [43, 80], [52, 75]], [[33, 43], [28, 51], [24, 56]],
  [[69, 44], [66, 52], [61, 61], [60, 73], [53, 81]], [[80, 32], [85, 40], [89, 48], [103, 50]],
  [[79, 48], [76, 57], [74, 73], [87, 71], [104, 65]], [[99, 57], [87, 71], [82, 82]],
  [[-3, 82], [7, 82], [20, 78], [28, 80]], [[-3, 90], [13, 86], [20, 91], [24, 104]],
  [[37, 65], [40, 73], [43, 80], [39, 90], [45, 103]], [[56, 95], [48, 90], [43, 80]],
  [[65, 79], [74, 73], [94, 81], [105, 85]], [[60, 92], [69, 97], [78, 93], [103, 92]],
];
