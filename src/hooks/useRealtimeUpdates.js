import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { rtdb } from '../services/firebase';

export const useRealtimeUpdates = (path) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const dataRef = ref(rtdb, path);
    
    const unsubscribe = onValue(dataRef, (snapshot) => {
      setData(snapshot.val());
      setLoading(false);
    }, (error) => {
      console.error('Error en tiempo real:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [path]);

  return { data, loading };
};