"use client";

import React, { useState, useEffect } from "react";
import ServicesSection from "./ServicesSection";
import ServicesSectionSkeleton from "@/components/ServicesSectionSkeleton";
import Container from "@/components/Container";
import { ServiceType } from "@/../../type";
import { servicesData } from "@/constants/services";
import { useTranslations } from "next-intl";

const DynamicServicesSection: React.FC = () => {
  const t = useTranslations("ServicesPage");
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/services");
        if (response.ok) {
          const data = await response.json();
          setServices(data);
        } else {
          // Fallback to static data if API fails
          setServices(servicesData);
        }
      } catch (error) {
        console.error("Error fetching services:", error);
        // Fallback to static data
        setServices(servicesData);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  if (loading) {
    return (
      <ServicesSectionSkeleton
        title={t("title")}
        subtitle={t("description")}
      />
    );
  }

  if (services.length === 0) {
    return (
      <section className="py-16 bg-gradient-to-b from-gray-50 to-white">
        <Container>
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t("title")}
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {t("description")}
            </p>
          </div>
          <div className="text-center py-10">
            <p className="text-gray-500 text-lg">
              {t("noServices")}
            </p>
          </div>
        </Container>
      </section>
    );
  }

  return (
    <ServicesSection
      title={t("title")}
      services={services}
      subtitle={t("description")}
      viewMoreLink="/services"
    />
  );
};

export default DynamicServicesSection;