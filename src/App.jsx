import { useRef, useState, useCallback, useEffect } from 'react';

import Places from './components/Places.jsx';
import Modal from './components/Modal.jsx';
import DeleteConfirmation from './components/DeleteConfirmation.jsx';
import logoImg from './assets/logo.png';
import AvailablePlaces from './components/AvailablePlaces.jsx';

function App() {
  const selectedPlace = useRef();

  const [userPlaces, setUserPlaces] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState();

  const [modalIsOpen, setModalIsOpen] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function fetchUserPlaces() {
      setIsFetching(true);
      try {
        const response = await fetch('/user-places');

        if (!response.ok) {
          throw new Error('Failed to fetch user places.');
        }

        const resData = await response.json();

        if (!ignore) {
          setUserPlaces(resData.places || []);
        }
      } catch (error) {
        if (!ignore) {
          setError(error.message || 'Failed to fetch user places.');
        }
      }

      if (!ignore) {
        setIsFetching(false);
      }
    }

    fetchUserPlaces();

    return () => {
      ignore = true;
    };
  }, []);

  async function updateUserPlaces(places) {
    try {
      const response = await fetch('/user-places', {
        method: 'PUT',
        body: JSON.stringify({ places }),
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to update user places.');
      }
    } catch (error) {
      setError(error.message || 'Failed to update user places.');
    }
  }

  function handleStartRemovePlace(place) {
    setModalIsOpen(true);
    selectedPlace.current = place;
  }

  function handleStopRemovePlace() {
    setModalIsOpen(false);
  }

  function handleSelectPlace(selectedPlace) {
    setUserPlaces((prevPickedPlaces) => {
      if (!prevPickedPlaces) {
        prevPickedPlaces = [];
      }
      if (prevPickedPlaces.some((place) => place.id === selectedPlace.id)) {
        return prevPickedPlaces;
      }
      const updatedPlaces = [selectedPlace, ...prevPickedPlaces];
      updateUserPlaces(updatedPlaces);
      return updatedPlaces;
    });
  }

  const handleRemovePlace = useCallback(async function handleRemovePlace() {
    setUserPlaces((prevPickedPlaces) => {
      const updatedPlaces = prevPickedPlaces.filter(
        (place) => place.id !== selectedPlace.current.id
      );
      updateUserPlaces(updatedPlaces);
      return updatedPlaces;
    });

    setModalIsOpen(false);
  }, []);

  return (
    <>
      <Modal open={modalIsOpen} onClose={handleStopRemovePlace}>
        <DeleteConfirmation
          onCancel={handleStopRemovePlace}
          onConfirm={handleRemovePlace}
        />
      </Modal>

      <header>
        <img src={logoImg} alt="Stylized globe" />
        <h1>PlacePicker</h1>
        <p>
          Create your personal collection of places you would like to visit or
          you have visited.
        </p>
      </header>
      <main>
        {error && (
          <p className="error center">{error}</p>
        )}
        {!error && (
          <Places
            title="I'd like to visit ..."
            fallbackText={
              isFetching
                ? 'Loading places...'
                : 'Select the places you would like to visit below.'
            }
            places={userPlaces}
            onSelectPlace={handleStartRemovePlace}
          />
        )}

        <AvailablePlaces onSelectPlace={handleSelectPlace} />
      </main>
    </>
  );
}

export default App;
