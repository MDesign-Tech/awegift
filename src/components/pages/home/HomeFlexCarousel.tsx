"use client";

import FlexCarousel from "@/components/FlexCarousel";
import {
  brandingImages,
  packagingImages,
  socialMediaImages,
  weddingImages,
} from "@/assets";
import "./HomeFlexCarousel.css";
import type { CSSProperties, ComponentType } from "react";
import { useTranslations } from "next-intl";

// FlexCarousel is a JS component whose inferred declaration incorrectly marks
// its optional callbacks and style props as required.
const TypedFlexCarousel = FlexCarousel as unknown as ComponentType<any>;

type HomeFlexCarouselProps = {
  preset?: "liquid" | "ribbon" | "vortex" | "arch";
  intro?: "rise" | "bloom" | "spin" | "deal" | "none";
  cardHeight?: number;
  gap?: number;
  squeeze?: number;
  focusOnClick?: boolean;
  captions?: boolean;
  fit?: "natural" | "portrait" | "square" | "landscape";
  radius?: number;
  lensWidth?: number;
  lensHeight?: number;
  tilt?: number;
  roundness?: number;
  bend?: number;
  reach?: number;
  curl?: "twist" | "rise" | "fall";
  dispersion?: number;
  liquid?: number;
  followCursor?: boolean;
  autoplay?: boolean;
  interval?: number;
  captureWheel?: boolean;
  onChange?: (...args: any[]) => void;
  onSelect?: (...args: any[]) => void;
  style?: CSSProperties;
};

export default function HomeFlexCarousel(props: HomeFlexCarouselProps) {
  const t = useTranslations("DesignCaptions");
  const carouselItems = [
    ...socialMediaImages.map((image, index) => ({
      ...image,
      title: t("socialCampaign", { count: index + 1 }),
    })),
    ...weddingImages.map((image, index) => ({
      ...image,
      title: t("weddingInvitation", { count: index + 1 }),
    })),
    ...packagingImages.map((image, index) => ({
      ...image,
      title: t("packagingDesign", { count: index + 1 }),
    })),
    ...brandingImages.map((image, index) => ({
      ...image,
      title: t("brandIdentity", { count: index + 1 }),
    })),
  ];

  return (
    <section
      className="home-flex-carousel-section"
      aria-label={t("featuredDesigns")}
    >
      <div className="home-flex-carousel-inner">
        <TypedFlexCarousel
          items={carouselItems}
          {...props}
          className="home-flex-carousel"
        />
      </div>
    </section>
  );
}
