import React from "react";

function ArtworkCard({ artwork, isFavorite, onToggleFavorite, onClick }) {
  const title = artwork.title || "Untitled";
  const artist = artwork.people?.[0]?.name || "Unknown Artist";
  const imageUrl = getBestAvailableImage(artwork);

  return (
    <div className="artwork-card" onClick={() => onClick(artwork)}>
      <div className="image-container">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={title}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = getFallbackImage(artwork) || '';
              e.target.style.objectFit = 'cover';
            }}
          />
        ) : (
          <div className="placeholder">No Image Available</div>
        )}
      </div>
      <div className="artwork-info">
        <h3>{title}</h3>
        <p>{artist}</p>
        <button
          className={`favorite-btn ${isFavorite ? "favorited" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(artwork);
          }}
        >
          {isFavorite ? "★ Favorited" : "☆ Add to Favorites"}
        </button>
      </div>
    </div>
  );
}

// Helper to get the best available image URL
function getBestAvailableImage(artwork) {
  if (!artwork) return null;

  const imageSources = [
    artwork.primaryimageurl,
    ...(artwork.images?.map(img => img.baseimageurl) || []),
    artwork.secondaryimageurl,
    artwork.thumbnailurl,
    artwork.url
  ];

  return imageSources.find(url => 
    url && typeof url === 'string' && url.startsWith('http')
  );
}

// Fallback for when primary image fails to load
function getFallbackImage(artwork) {
  if (!artwork) return null;
  
  const fallbackSources = [
    ...(artwork.images?.slice(1).map(img => img.baseimageurl) || []),
    artwork.secondaryimageurl,
    artwork.thumbnailurl
  ];

  return fallbackSources.find(url => 
    url && typeof url === 'string' && url.startsWith('http')
  );
}

export default ArtworkCard;