'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

type Trip = {
  id: string;
  title: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
};

export default function Home() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const fetchTrips = async () => {
      const { data, error } = await supabase.from('trips').select('*');

      if (error) {
        console.error(error);
        setErrorMessage(error.message);
        return;
      }

      setTrips(data || []);
    };

    fetchTrips();
  }, []);

  return (
    <main style={{ padding: '24px' }}>
      <h1>旅行一覧</h1>

      {errorMessage && <p style={{ color: 'red' }}>エラー: {errorMessage}</p>}

      {trips.length === 0 ? (
        <p>まだ旅行データがありません。</p>
      ) : (
        <ul>
          {trips.map((trip) => (
            <li key={trip.id}>
              <strong>{trip.title}</strong>
              <br />
              {trip.description}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}