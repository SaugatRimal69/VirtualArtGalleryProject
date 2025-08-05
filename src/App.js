import React, { useEffect, useState } from "react";
import axios from "axios";
import ArtworkCard from "./components/ArtworkCard";
import SearchBar from "./components/SearchBar";
import BackgroundGallery from "./components/BackgroundGallery";

const API_KEY = "a63166e0-8491-4fa7-a6c2-bc221c46a511";

const getSafe = (fn, defaultValue = 'Unknown') => {
  try {
    const value = fn();
    return value == null ? defaultValue : value;
  } catch {
    return defaultValue;
  }
};

const getBestAvailableImage = (artwork) => {
  if (!artwork) return null;
  const imageSources = [
    artwork.primaryimageurl,
    ...(artwork.images?.map(img => img.baseimageurl) || []),
    artwork.secondaryimageurl,
    artwork.thumbnailurl,
    artwork.url
  ];
  return imageSources.find(url => url && typeof url === 'string' && url.startsWith('http'));
};

function App() {
  const [artworks, setArtworks] = useState([]);
  const [query, setQuery] = useState("painting");
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [selectedArtwork, setSelectedArtwork] = useState(null);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [isZoomed, setIsZoomed] = useState(false);
  const [relatedArtworks, setRelatedArtworks] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("favorites");
    if (stored) {
      try {
        setFavorites(JSON.parse(stored));
      } catch {
        setFavorites([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  const fetchArtworks = async (newPage = 1, reset = false) => {
    if (showFavorites) return;
    
    setLoading(true);
    try {
      const response = await axios.get(
        `https://api.harvardartmuseums.org/object`,
        {
          params: {
            apikey: API_KEY,
            title: query,
            size: 12,
            page: newPage,
            hasimage: 1,
            sort: "random",
          },
        }
      );
      
      if (reset) {
        setArtworks(response.data?.records || []);
        setPage(1);
      } else {
        setArtworks(prev => [...prev, ...(response.data?.records || [])]);
      }
      
      setHasMore(response.data?.info?.next ? true : false);
    } catch (error) {
      console.error("Error fetching artworks:", error);
      setArtworks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtworks(1, true);
  }, [query, showFavorites]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchArtworks(nextPage);
  };

  useEffect(() => {
    if (selectedArtwork?.id) {
      const fetchRelated = async () => {
        try {
          const response = await axios.get(
            `https://api.harvardartmuseums.org/object`,
            {
              params: {
                apikey: API_KEY,
                classification: selectedArtwork.classification,
                size: 4,
                hasimage: 1,
                sort: "random",
                id: `!${selectedArtwork.id}`
              },
            }
          );
          setRelatedArtworks(response.data?.records || []);
        } catch (error) {
          console.error("Error fetching related artworks:", error);
          setRelatedArtworks([]);
        }
      };
      fetchRelated();
      setIsImageLoading(true);
      setIsZoomed(false);
    }
  }, [selectedArtwork]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (selectedArtwork && e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedArtwork]);

  const toggleFavorite = (artwork) => {
    if (!artwork?.id) return;
    setFavorites(prev => 
      prev.some(fav => fav.id === artwork.id)
        ? prev.filter(fav => fav.id !== artwork.id)
        : [...prev, artwork]
    );
  };

  const isFavorite = (artwork) => {
    return artwork?.id && favorites.some(fav => fav.id === artwork.id);
  };

  const handleArtworkClick = (artwork) => {
    if (artwork?.id) {
      setSelectedArtwork(artwork);
    }
  };

  const closeModal = () => {
    setSelectedArtwork(null);
    setRelatedArtworks([]);
  };

  return (
    <div className="app">
      <BackgroundGallery />
      <h1>🎨 Virtual Art Gallery Explorer 🖌️</h1>
      <div className="controls">
        <SearchBar query={query} setQuery={setQuery} />
        <button 
          className={`view-toggle ${showFavorites ? 'active' : ''}`}
          onClick={() => setShowFavorites(!showFavorites)}
        >
          {showFavorites ? 'Show All Artworks' : '⭐ Show Favorites'}
        </button>
      </div>
      
      {loading && page === 1 ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading artworks...</p>
        </div>
      ) : (showFavorites ? favorites : artworks)?.length > 0 ? (
        <>
          <div className="gallery">
            {(showFavorites ? favorites : artworks).map(art => (
              <ArtworkCard
                key={art.id}
                artwork={art}
                isFavorite={isFavorite(art)}
                onToggleFavorite={toggleFavorite}
                onClick={handleArtworkClick}
              />
            ))}
          </div>
          {!showFavorites && hasMore && (
            <div className="load-more-container">
              <button 
                className="load-more-btn"
                onClick={loadMore}
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Load More Artworks'}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <p>{showFavorites ? 'No favorites yet. Add some!' : 'No artworks found. Try another search.'}</p>
          <div className="empty-state-illustration">🎨</div>
        </div>
      )}

      {selectedArtwork && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal" onClick={closeModal}>
              &times;
            </button>
            <div className="modal-image-container framed-image">
              {getBestAvailableImage(selectedArtwork) ? (
                <>
                  {isImageLoading && <div className="image-loading">Loading image...</div>}
                  <img
                    src={getBestAvailableImage(selectedArtwork)}
                    alt={getSafe(() => selectedArtwork.title)}
                    className={isZoomed ? 'zoomed' : ''}
                    onClick={() => setIsZoomed(!isZoomed)}
                    onLoad={() => setIsImageLoading(false)}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = getBestAvailableImage({
                        ...selectedArtwork,
                        primaryimageurl: null
                      }) || '';
                    }}
                    style={{ display: isImageLoading ? 'none' : 'block' }}
                  />
                </>
              ) : (
                <div className="modal-placeholder framed-image">
                  <div className="palette-icon">🎨</div>
                  <p>No Image Available</p>
                </div>
              )}
            </div>
            <div className="modal-info">
              <h2>{getSafe(() => selectedArtwork.title)}</h2>
              <p><span className="info-label">Artist:</span> {getSafe(() => selectedArtwork.people[0].name)}</p>
              <p><span className="info-label">Date:</span> {getSafe(() => selectedArtwork.dated)}</p>
              <p><span className="info-label">Medium:</span> {getSafe(() => selectedArtwork.medium)}</p>
              <p><span className="info-label">Dimensions:</span> {getSafe(() => selectedArtwork.dimensions)}</p>
              <p><span className="info-label">Culture:</span> {getSafe(() => selectedArtwork.culture)}</p>
              <p><span className="info-label">Department:</span> {getSafe(() => selectedArtwork.division)}</p>
              
              <button
                className={`favorite-btn ${isFavorite(selectedArtwork) ? "favorited" : ""}`}
                onClick={() => toggleFavorite(selectedArtwork)}
              >
                {isFavorite(selectedArtwork) ? "★ Remove Favorite" : "☆ Add Favorite"}
              </button>
            </div>

            {relatedArtworks?.length > 0 && (
              <div className="related-artworks">
                <h3>Related Artworks</h3>
                <div className="related-grid">
                  {relatedArtworks
                    .filter(art => getBestAvailableImage(art))
                    .map(art => (
                      <div className="framed-thumbnail" key={art.id}>
                        <img
                          src={getBestAvailableImage(art)}
                          alt={getSafe(() => art.title)}
                          onClick={() => handleArtworkClick(art)}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none';
                          }}
                        />
                      </div>
                    ))
                  }
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;