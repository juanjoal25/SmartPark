import { useState, useEffect } from 'react';
import { getParkingData, subscribeToParkingUpdates } from '../services/parking.service';

export const useParkingData = (blockId = null) => {
  const [parkingData, setParkingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let unsubscribe;

    const loadData = async () => {
      try {
        setLoading(true);
        const data = await getParkingData();
        setParkingData(data);
        
        // Suscribirse a actualizaciones en tiempo real si se especifica un bloque
        if (blockId) {
          unsubscribe = subscribeToParkingUpdates(blockId, (updatedData) => {
            setParkingData(prev => ({
              ...prev,
              blocks: {
                ...prev?.blocks,
                [blockId]: updatedData
              }
            }));
          });
        }
      } catch (err) {
        setError(err);
        console.error('Error cargando datos de parqueo:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [blockId]);

  return { parkingData, loading, error };
};