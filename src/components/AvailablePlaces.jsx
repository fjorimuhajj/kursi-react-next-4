import { useEffect, useState } from 'react';

import Places from './Places.jsx';
import { sortPlacesByDistance } from '../loc.js';

export default function AvailablePlaces({ onSelectPlace }) {
  const [availablePlaces, setAvailablePlaces] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState();

  useEffect(() => {
    let ignore = false;

    async function fetchPlaces() {
      setIsFetching(true);
      try {
        const response = await fetch('/places');

        if (!response.ok) {
          throw new Error('Failed to fetch places.');
        }

        const resData = await response.json();
        const places = resData.places || [];

        if (!navigator.geolocation) {
          if (!ignore) {
            setAvailablePlaces(places);
            setIsFetching(false);
          }
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (position) => {
            if (ignore) {
              return;
            }
            const sortedPlaces = sortPlacesByDistance(
              places,
              position.coords.latitude,
              position.coords.longitude
            );
            setAvailablePlaces(sortedPlaces);
            setIsFetching(false);
          },
          () => {
            if (ignore) {
              return;
            }
            setAvailablePlaces(places);
            setIsFetching(false);
          }
        );
      } catch (error) {
        if (!ignore) {
          setError(error.message || 'Failed to fetch places.');
          setIsFetching(false);
        }
      }
    }

    fetchPlaces();

    return () => {
      ignore = true;
    };
  }, []);

  if (error) {
    return (
      <section className="places-category">
        <h2>Available Places</h2>
        <p className="error center">{error}</p>
      </section>
    );
  }

  return (
    <Places
      title="Available Places"
      places={availablePlaces}
      fallbackText={isFetching ? 'Loading places...' : 'No places available.'}
      onSelectPlace={onSelectPlace}
    />
  );
}
