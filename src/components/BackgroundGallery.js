import React, { useEffect, useState } from 'react';

const backgroundImages = [
  // Van Gogh
  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/1920px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg",
  "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Vincent_van_Gogh_-_Sunflowers_-_VGM_F458.jpg/1920px-Vincent_van_Gogh_-_Sunflowers_-_VGM_F458.jpg",
  
  // Da Vinci
  "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg/1920px-Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg",
  
  // Rembrandt
  "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/The_Nightwatch_-_HD.jpg/1920px-The_Nightwatch_-_HD.jpg",
  
  // Picasso
  "https://upload.wikimedia.org/wikipedia/en/thumb/7/74/PicassoGuernica.jpg/1920px-PicassoGuernica.jpg",
  "https://upload.wikimedia.org/wikipedia/en/thumb/4/4c/Les_Demoiselles_d%27Avignon.jpg/1920px-Les_Demoiselles_d%27Avignon.jpg"
];

const BackgroundGallery = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        (prevIndex + 1) % backgroundImages.length
      );
    }, 5000); // Change image every 8 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <div 
        className="art-background"
        style={{ 
          backgroundImage: `url(${backgroundImages[currentImageIndex]})`
        }}
      />
      <div className="overlay-gradient" />
    </>
  );
};

export default BackgroundGallery;