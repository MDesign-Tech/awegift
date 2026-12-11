"use client";

import { useState } from "react";
import Image from "next/image";
interface Props {
  images: string[];
  thumbsail?: string;
  productName: string;
  imageAltText?: string;
}

const ProductImages = ({ images, thumbsail, productName, imageAltText }: Props) => {
  const thumbnailImages = thumbsail
    ? [thumbsail, ...images.filter((img) => img !== thumbsail)]
    : images;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [opacity, setOpacity] = useState(1);
  const currentImage = thumbnailImages[currentIndex] || "";

  const changeImage = (index: number) => {
    setOpacity(0);
    setTimeout(() => {
      setCurrentIndex(index);
      setOpacity(1);
    }, 500);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image */}
      <div className="relative order-1 aspect-square w-full overflow-hidden bg-light-bg rounded-md">
        {currentImage && (
          <Image
            src={currentImage}
            alt={imageAltText?.trim() || productName}
            fill
            sizes="(max-width: 767px) 100vw, 50vw"
            priority
            className={`rounded-md object-contain transition-opacity duration-500 ${opacity === 0 ? "opacity-0" : "opacity-100"}`}
          />
        )}
      </div>
      {/* Thumbnails */}
      <div className="order-2 flex gap-2 flex-row md:gap-2 overflow-x-auto md:overflow-visible">
        {thumbnailImages?.map((item, index) => (
          <Image
            src={item}
            alt={`${productName} - image ${index + 1}`}
            key={index}
            width={96}
            height={96}
            sizes="96px"
            className={`w-16 h-16 md:w-24 md:h-24 object-contain cursor-pointer opacity-80 hover:opacity-100 duration-300 border border-gray-200 rounded-md flex-shrink-0 ${
              currentImage === item && "border-gray-500 opacity-100"
            }`}
            loading="lazy"
            onClick={() => changeImage(index)}
          />
        ))}
      </div>
    </div>
  );
};

export default ProductImages;
