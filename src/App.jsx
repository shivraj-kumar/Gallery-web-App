import { useReducer, useEffect, useState, useMemo, useCallback } from 'react';
import useFetchPhotos from './hooks/useFetchPhotos';
import './App.css';

// Reducer for favourites
const favouritesReducer = (state, action) => {
  switch (action.type) {
    case 'TOGGLE_FAVOURITE': {
      const isFavourite = state.includes(action.payload);
      const newState = isFavourite
        ? state.filter((id) => id !== action.payload)
        : [...state, action.payload];
      localStorage.setItem('favourites', JSON.stringify(newState));
      return newState;
    }
    case 'SET_INITIAL': {
      return action.payload;
    }
    default:
      return state;
  }
};

function App() {
  const { photos, loading, error } = useFetchPhotos();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Initialize favourites from localStorage
  const initialState = JSON.parse(localStorage.getItem('favourites')) || [];
  const [favourites, dispatch] = useReducer(favouritesReducer, initialState);

  // Requirement: useMemo to compute filtered list
  const filteredPhotos = useMemo(() => {
    return photos.filter((photo) =>
      photo.author.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [photos, searchTerm]);

  // Requirement: useCallback for search filter handler
  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, []);

  const toggleFavourite = (id) => {
    dispatch({ type: 'TOGGLE_FAVOURITE', payload: id });
  };

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-500 text-xl font-semibold">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-indigo-600 mb-6 underline decoration-indigo-200">
          Photo Gallery Web App
        </h1>
        
        <div className="max-w-md mx-auto">
          <input
            type="text"
            placeholder="Search by author..."
            className="w-full px-4 py-2 border-2 border-indigo-100 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors shadow-sm"
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>
      </header>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Loading precious moments...</p>
        </div>
      ) : (
        <main>
          {filteredPhotos.length === 0 ? (
            <p className="text-center text-gray-500 mt-10">No photos found for "{searchTerm}"</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredPhotos.map((photo) => {
                const isFav = favourites.includes(photo.id);
                return (
                  <div 
                    key={photo.id} 
                    className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 group"
                  >
                    <div className="relative aspect-square overflow-hidden">
                      <img
                        src={photo.download_url}
                        alt={`Photo by ${photo.author}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-4 flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-700 truncate mr-2">
                        {photo.author}
                      </p>
                      <button
                        onClick={() => toggleFavourite(photo.id)}
                        className={`p-2 rounded-full transition-colors duration-200 ${
                          isFav 
                            ? 'text-red-500 bg-red-50' 
                            : 'text-gray-400 bg-gray-50 hover:text-red-400'
                        }`}
                        aria-label={isFav ? "Remove from favourites" : "Add to favourites"}
                      >
                        <svg 
                          xmlns="http://www.w3.org/2000/svg" 
                          className="h-6 w-6" 
                          fill={isFav ? "currentColor" : "none"} 
                          viewBox="0 0 24 24" 
                          stroke="currentColor"
                        >
                          <path 
                            strokeLinecap="round" 
                            strokeLinejoin="round" 
                            strokeWidth={2} 
                            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      )}
    </div>
  );
}

export default App;
