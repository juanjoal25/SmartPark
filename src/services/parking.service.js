import { ref, onValue, get } from 'firebase/database';
import { rtdb } from './firebase';

export const getParkingData = async () => {
  const parkingRef = ref(rtdb, 'parking');
  const snapshot = await get(parkingRef);
  return snapshot.val();
};

export const getBlockData = async (blockId) => {
  const blockRef = ref(rtdb, `parking/blocks/${blockId}`);
  const snapshot = await get(blockRef);
  return snapshot.val();
};

export const getFloorData = async (blockId, floorId) => {
  const floorRef = ref(rtdb, `parking/blocks/${blockId}/floors/${floorId}`);
  const snapshot = await get(floorRef);
  return snapshot.val();
};

export const subscribeToParkingUpdates = (blockId, callback) => {
  const blockRef = ref(rtdb, `parking/blocks/${blockId}`);
  return onValue(blockRef, (snapshot) => {
    callback(snapshot.val());
  });
};

export const subscribeToCellUpdates = (blockId, floorId, cellId, callback) => {
  const cellRef = ref(rtdb, `parking/blocks/${blockId}/floors/${floorId}/cells/${cellId}`);
  return onValue(cellRef, (snapshot) => {
    callback(snapshot.val());
  });
};