import React from "react";

function SearchBar({ query, setQuery }) {
  return (
    <input
      className="search-bar"
      type="text"
      value={query}
      placeholder="Search artworks by title..."
      onChange={(e) => setQuery(e.target.value)}
    />
  );
}

export default SearchBar;
