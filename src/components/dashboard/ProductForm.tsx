"use client";

import { useState, useEffect, useRef } from "react";
import { FiLoader, FiX, FiUpload, FiTrash2, FiPlus, FiZap } from "react-icons/fi";
import { toast } from "react-hot-toast";
import { ProductType } from "../../../type";
import { CldUploadWidget, CldImage } from 'next-cloudinary';
import { getCurrencySymbol } from "@/lib/currency";
import { MAX_ORDER_QUANTITY } from "@/lib/productLimits";
import PriceFormat from "@/components/PriceFormat";

const generateSKU = (product: { categories: string[]; title: string; id: string | number }) => {
  const { categories, title, id } = product;
  const catCode = (categories && categories.length > 0) ? categories[0].substring(0, 3).toUpperCase() : 'GEN';
  const productCode = (title || '').substring(0, 3).toUpperCase() || 'PRD';
  const uniqueId = id.toString().padStart(3, '0');
  return `${catCode}-${productCode}-${uniqueId}`;
};

interface ProductFormProps {
  product?: ProductType | null;
  onCancel: () => void;
  onSuccess: () => void;
  refetchProducts: () => Promise<void>;
}

interface ProductSuggestions {
  title: string;
  shortDescription: string;
  description: string;
  brand: string;
  category: string;
  tags: string[];
  colors: string[];
  materials: string[];
  productType: string;
  characteristics: string[];
  seoTitle: string;
  metaDescription: string;
  seoKeywords: string[];
  imageAltText: string;
}

export default function ProductForm({ product, onCancel, onSuccess, refetchProducts }: ProductFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<ProductType>({
    id: "",
    title: "M Design",
    slug: "",
    shortDescription: "",
    description: "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Rem dolores, quo soluta sit ea ratione eligendi neque suscipit sequi, veniam id, nostrum amet? Officia dolorem, adipisci velit error natus maxime sed, provident eum assumenda eaque perspiciatis. Sit culpa quaerat vero minus. Necessitatibus sapiente, sed dolor cumque magnam quam perferendis dolorem.",
    categories: [],
    pricingType: "fixed",
    priceRange: { min: 0, max: 0 },
    price: 0,
    discount: 0,
    stock: 1,
    lowStockThreshold: 5,
    stockStatus: "in_stock",
    allowBackorders: false,
    enableStockManagement: true,
    isUnlimitedStock: false,
    brand: "",
    sku: "",
    productType: "physical",
    hasNoDimensionsOrWeight: false,
    weight: 1,
    weightUnit: "kg",
    dimensionUnit: "cm",
    dimensions: { length: 1, width: 1, height: 1 },
    sizes: [],
    materials: [],
    models: [],
    variations: [],
    requiresShipping: true,
    returnPolicyType: "default",
    warrantyType: "default",
    productStatus: "draft",
    visibility: "public",
    isNewArrival: false,
    isBestSeller: false,
    displayPriority: 0,
    warrantyInformation: "1 year warranty",
    returnPolicy: "30 days return policy",
    minimumOrderQuantity: 3,
    isUnlimitedMinimumOrderQuantity: false,
    tags: [],
    colors: [],
    reviews: [],
    rating: 1,
    images: [],
    thumbnail: "",
    currency: "RWF",
    isActive: true,
    isFeatured: false,
    meta: { createdAt: "", updatedAt: "", barcode: "", qrCode: "" },
  });

  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string }>>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [customCategory, setCustomCategory] = useState("");
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [showAddCategoryForm, setShowAddCategoryForm] = useState(false);
  const [categoryFormData, setCategoryFormData] = useState({
    name: "",
    slug: "",
    description: "",
    image: "",
  });
  const [addingCategory, setAddingCategory] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tagInput, setTagInput] = useState("");
  const [colorInput, setColorInput] = useState("");
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [generatingDescriptions, setGeneratingDescriptions] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<ProductSuggestions | null>(null);
  const appliedAiValues = useRef<{
    generated: Partial<ProductType>;
    previous: Record<string, unknown>;
  } | null>(null);
  const [deletingThumbnail, setDeletingThumbnail] = useState(false);




  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/admin/categories");
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
      } finally {
        setCategoriesLoading(false);
      }
    };
    fetchCategories();
  }, []);

  // Fill form if editing
  useEffect(() => {
    if (product) {
      setFormData({
        ...product,
        productStatus: product.productStatus || (product.isActive === false ? "unpublished" : "published"),
        slug: product.slug || product.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        shortDescription: product.shortDescription || "",
        pricingType: product.pricingType || "fixed",
        priceRange: product.priceRange || { min: product.price ?? 0, max: product.price ?? 0 },
        productType: product.productType || "physical",
        lowStockThreshold: product.lowStockThreshold ?? 5,
        enableStockManagement: product.enableStockManagement !== false,
        hasNoDimensionsOrWeight: product.hasNoDimensionsOrWeight === true,
        isUnlimitedStock: product.isUnlimitedStock === true,
        isUnlimitedMinimumOrderQuantity:
          product.isUnlimitedMinimumOrderQuantity === true,
      });
    }
  }, [product]);

  const seoWarnings = [
    !formData.title.trim() ? "Add a product name." : "",
    !formData.description.trim() ? "Add a useful product description." : "",
    formData.seoTitle && formData.seoTitle.length > 70 ? "SEO title is over 70 characters." : "",
    formData.metaDescription && formData.metaDescription.length > 160 ? "Meta description is over 160 characters." : "",
    formData.images?.length || formData.thumbnail ? (!formData.imageAltText?.trim() ? "Add descriptive image alt text." : "") : "Add a product image when available.",
    !formData.slug?.trim() ? "Add a URL slug." : "",
  ].filter(Boolean);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.slug?.trim()) newErrors.slug = "URL slug is required";
    if (!formData.description.trim()) newErrors.description = "Description is required";
    if (formData.productStatus === "scheduled") {
      const scheduledTime = formData.publishDate ? Date.parse(formData.publishDate) : Number.NaN;
      if (!Number.isFinite(scheduledTime) || scheduledTime <= Date.now()) newErrors.publishDate = "Choose a future publish date for a scheduled product";
    }
    if (formData.pricingType === "fixed" && (!Number.isFinite(formData.price) || Number(formData.price) < 0)) newErrors.price = "Price must be 0 or greater";
    if (formData.pricingType === "fixed" && formData.discount < 0) newErrors.discount = "Discount cannot be negative";
    if (formData.pricingType === "fixed" && Number(formData.discount) > Number(formData.price)) newErrors.discount = "Discount cannot exceed the regular price";
    const variationPrices = (formData.variations || []).map((variation) => Number(variation.price)).filter((price) => Number.isFinite(price) && price >= 0);
    if (variationPrices.length && Number(formData.discount || 0) > Math.min(...variationPrices)) newErrors.discount = "Discount cannot exceed the lowest variation price";
    if (formData.pricingType === "range") {
      const range = formData.priceRange || { min: 0, max: 0 };
      if (!Number.isFinite(range.min) || !Number.isFinite(range.max) || range.min < 0 || range.max < 0) newErrors.priceRange = "Prices must be valid non-negative amounts";
      else if (range.min > range.max) newErrors.priceRange = "Minimum price cannot exceed maximum price";
      else if (formData.discount < 0 || formData.discount > range.min) newErrors.discount = "Discount cannot exceed the minimum price";
      else if (variationPrices.length && Number(formData.discount || 0) > Math.min(...variationPrices)) newErrors.discount = "Discount cannot exceed the lowest variation price";
    }
    if (!formData.categories || formData.categories.length === 0) newErrors.category = "At least one category is required";
    if (!formData.isUnlimitedStock && formData.stock < 0) {
      newErrors.stock = "Stock must be 0 or greater";
    }
    if (
      !formData.isUnlimitedMinimumOrderQuantity &&
      (!Number.isSafeInteger(formData.minimumOrderQuantity) ||
        formData.minimumOrderQuantity < 1 ||
        formData.minimumOrderQuantity > MAX_ORDER_QUANTITY)
    ) {
      newErrors.minimumOrderQuantity = `Minimum order quantity must be between 1 and ${MAX_ORDER_QUANTITY}`;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const scrollToFirstError = () => {
    // Find the first error field and scroll to it
    const errorFields = ['title', 'slug', 'description', 'category', 'price', 'discount', 'priceRange', 'stock', 'minimumOrderQuantity'];
    for (const field of errorFields) {
      if (errors[field]) {
        const element = field === "category"
          ? document.querySelector<HTMLElement>('[name="product-categories"]')
          : document.getElementById(field);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.focus();
          break;
        }
      }
    }
  };


  const handleDeleteImage = async (url: string) => {
    setDeletingId(url);
    try {
      const public_id = url.split("/").pop()?.split(".")[0]; // optional: extract public_id from URL
      const response = await fetch("/api/cloudinary/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ public_id }),
      });

      if (response.ok) {
        setFormData(prev => ({
          ...prev,
          images: prev.images.filter(img => img !== url)
        }));
        toast.success("Image deleted successfully!");
      } else {
        const errorData = await response.json();
        toast.error(`Failed to delete image: ${errorData.error}`);
      }
    } catch (error) {
      console.error("Error deleting image:", error);
      toast.error("Error deleting image. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };


  const handleDeleteThumbnail = async () => {
    setDeletingThumbnail(true);
    try {
      const public_id = formData.thumbnail.split("/").pop()?.split(".")[0];
      const response = await fetch("/api/cloudinary/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ public_id }),
      });

      if (response.ok) {
        handleInputChange("thumbnail", "");
        toast.success("Thumbnail deleted successfully!");
      } else {
        const errorData = await response.json();
        toast.error(`Failed to delete thumbnail: ${errorData.error}`);
      }
    } catch (error) {
      console.error("Error deleting thumbnail:", error);
      toast.error("Error deleting thumbnail. Please try again.");
    } finally {
      setDeletingThumbnail(false);
    }
  };


  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => {
      const newData = { ...prev };
      if (field.includes('.')) {
        const keys = field.split('.');
        let current: any = newData;
        for (let i = 0; i < keys.length - 1; i++) {
          if (!current[keys[i]]) current[keys[i]] = {};
          current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = value;
      } else {
        (newData as any)[field] = value;
      }

      if (field === "title" && !product) {
        newData.slug = value
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");
      }

      // Keep existing SKU generation for edit compatibility.
      if ((field === "title" || field === "categories") && product?.id) {
        newData.sku = generateSKU({
          categories: newData.categories,
          title: newData.title,
          id: product.id,
        });
      }

      return newData;
    });

    if (errors[field]) setErrors(prev => ({ ...prev, [field]: "" }));
  };

  const handleDimensionChange = (dim: keyof ProductType['dimensions'], value: number) => {
    handleInputChange(`dimensions.${dim}`, value);
  };

  const handleCategoryFormChange = (field: string, value: string) => {
    setCategoryFormData(prev => ({
      ...prev,
      [field]: value,
      // Auto-generate slug when name changes
      ...(field === "name" && { slug: value.toLowerCase().replace(/[^a-zA-Z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') }),
    }));
  };

  const handleAddCategory = async () => {
    if (!categoryFormData.name.trim() || !categoryFormData.description.trim()) {
      toast.error("Category name and description are required");
      return;
    }

    setAddingCategory(true);
    try {
      const response = await fetch("/api/admin/categories/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(categoryFormData),
      });

      if (response.ok) {
        const newCategory = await response.json();
        toast.success("Category added successfully!");

        // Refresh categories list
        const categoriesRes = await fetch("/api/admin/categories");
        if (categoriesRes.ok) {
          const updatedCategories = await categoriesRes.json();
          setCategories(updatedCategories);
          setCategoriesLoading(false);
        }

        // Auto-select the new category
        handleInputChange("categories", [...formData.categories, newCategory.name]);

        // Hide the form and reset
        setShowAddCategoryForm(false);
        setCategoryFormData({ name: "", slug: "", description: "", image: "" });
      } else {
        const errorData = await response.json();
if (response.status === 401 && errorData.code === 'USER_DELETED') {
  toast.error('Account deleted');
}
 toast.error(errorData.error || "Failed to add category");
      }
    } catch (error) {
      console.error("Error adding category:", error);
      toast.error("Error adding category");
    } finally {
      setAddingCategory(false);
    }
  };

  const generateDescriptions = async () => {
    const images = formData.images?.length
      ? formData.images.slice(0, 3)
      : formData.thumbnail
        ? [formData.thumbnail]
        : [];
    if (!images.length) {
      toast.error("Upload at least one product image before generating descriptions.");
      return;
    }
    setGeneratingDescriptions(true);
    try {
      const requestData = new FormData();
      requestData.append("imageUrls", JSON.stringify(images));
      const response = await fetch("/api/admin/ai/generate-product", {
        method: "POST",
        body: requestData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not generate product suggestions.");
      setAiSuggestions({
        ...data,
        seoKeywords: Array.isArray(data.seoKeywords) ? data.seoKeywords : [],
      } as ProductSuggestions);
      toast.success("Product suggestions are ready to review.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not generate product suggestions.");
    } finally {
      setGeneratingDescriptions(false);
    }
  };

  const applyAiSuggestions = () => {
    if (!aiSuggestions) return;
    const category = categories.find(
      (item) => item.name.toLowerCase() === aiSuggestions.category.trim().toLowerCase()
    );
    const suggestedType = aiSuggestions.productType.trim().toLowerCase().replace(/\s+product$/, "");
    const productTypes: ProductType["productType"][] = ["physical", "digital", "service", "custom"];
    const productType = productTypes.find((type) => type === suggestedType);
    const generated: Partial<ProductType> = {
      title: aiSuggestions.title,
      slug: aiSuggestions.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""),
      shortDescription: aiSuggestions.shortDescription,
      description: aiSuggestions.description,
      brand: aiSuggestions.brand,
      categories: category ? [category.name] : formData.categories,
      tags: aiSuggestions.tags,
      colors: aiSuggestions.colors,
      materials: aiSuggestions.materials,
      seoTitle: aiSuggestions.seoTitle,
      metaDescription: aiSuggestions.metaDescription,
      seoKeywords: aiSuggestions.seoKeywords,
      imageAltText: aiSuggestions.imageAltText,
      ...(productType ? { productType } : {}),
      ...(aiSuggestions.characteristics.length ? {
        customAttributes: [
          ...(formData.customAttributes || []).filter((item) => item.name !== "Visible characteristics"),
          { name: "Visible characteristics", value: aiSuggestions.characteristics.join(", ") },
        ],
      } : {}),
    };
    const fieldsWithExistingValues = Object.keys(generated).filter((key) => {
      const value = formData[key as keyof ProductType];
      return Array.isArray(value) ? value.length > 0 : typeof value === "string" && value.trim().length > 0;
    });
    if (fieldsWithExistingValues.length && !window.confirm(
      "Some product fields already contain information. Apply the AI suggestions and replace those values?"
    )) return;

    const previous = Object.fromEntries(
      Object.keys(generated).map((key) => [key, formData[key as keyof ProductType]])
    );
    appliedAiValues.current = { generated, previous };
    setFormData((current) => ({ ...current, ...generated }));
    if (aiSuggestions.category && !category) {
      toast("The suggested category is not in the current category list. Select a category manually.");
    }
    if (aiSuggestions.productType && !productType) {
      toast("Review the suggested product type; it does not match an available product type.");
    }
    toast.success("Suggestions applied. Review and edit the product fields before saving.");
  };

  const clearAiSuggestions = () => {
    const applied = appliedAiValues.current;
    if (applied) {
      setFormData((current) => {
        const restored = { ...current };
        Object.entries(applied.generated).forEach(([key, generated]) => {
          if (JSON.stringify(current[key as keyof ProductType]) === JSON.stringify(generated)) {
            (restored as Record<string, unknown>)[key] = applied.previous[key];
          }
        });
        return restored;
      });
      appliedAiValues.current = null;
    }
    setAiSuggestions(null);
  };

  const updateAiSuggestion = <K extends keyof ProductSuggestions,>(
    key: K,
    value: ProductSuggestions[K]
  ) => setAiSuggestions((current) => current ? { ...current, [key]: value } : current);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      // Scroll to first error after a brief delay to allow DOM updates
      setTimeout(() => scrollToFirstError(), 100);
      return;
    }

    setLoading(true);
    try {
      const url = product
        ? `/api/admin/products/${String(product.id)}`
        : `/api/admin/products/add`;
      const method = product ? "PUT" : "POST";

      // Exclude id and meta fields as they are handled by the backend
      const { id, meta, ...formPayload } = formData;
      const dataToSend = {
        ...formPayload,
        price: formPayload.pricingType === "fixed" ? Number(formPayload.price) : undefined,
        priceRange: formPayload.pricingType === "range" ? formPayload.priceRange : undefined,
        discount: Number(formPayload.discount || 0),
      };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend),
      });

      if (response.ok) {
        await refetchProducts();
        toast.success(product ? "Product updated successfully!" : "Product added successfully!");
        onSuccess();

      } else {
        const errorData = await response.json();
        if (response.status === 404 && errorData.error === "Product not found") {
          toast.error("This product no longer exists. Please refresh the page.");
        } else {
          toast.error(errorData.error || `Failed to ${product ? 'update' : 'add'} product`);
        }
      }
    } catch (error) {
      console.error(`Error ${product ? 'updating' : 'adding'} product:`, error);
      toast.error(`Error ${product ? 'updating' : 'adding'} product`);
    } finally {
      setLoading(false);
    }
  };

  const fixedFinalPrice = Math.max(0, Number(formData.price || 0) - Number(formData.discount || 0));
  const rangeFinalMin = Math.max(0, Number(formData.priceRange?.min || 0) - Number(formData.discount || 0));
  const rangeFinalMax = Math.max(0, Number(formData.priceRange?.max || 0) - Number(formData.discount || 0));

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Basic information */}
      <section aria-labelledby="product-basic-heading" className="space-y-4 rounded-xl border border-gray-200 p-4">
        <div>
          <h2 id="product-basic-heading" className="text-base font-semibold text-gray-900">Basic product information</h2>
          <p className="mt-1 text-sm text-gray-500">Define the product name, URL, descriptions, categories, SKU, and product type.</p>
        </div>
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
        <input
          id="title"
          type="text"
          value={formData.title}
          required
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "title-error" : undefined}
          onChange={(e) => handleInputChange("title", e.target.value)}
          className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-theme-color text-sm sm:text-base ${errors.title ? "border-red-500" : "border-gray-300"}`}
        />
        {errors.title && <p id="title-error" role="alert" className="text-red-500 text-sm">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="product-brand" className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
        <input
          id="product-brand"
          value={formData.brand || ""}
          onChange={(e) => handleInputChange("brand", e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-theme-color text-sm sm:text-base"
          placeholder="Leave blank if unknown"
        />
      </div>

      <div>
        <label htmlFor="slug" className="block text-sm font-medium text-gray-700 mb-2">URL slug *</label>
        <input
          id="slug"
          type="text"
          value={formData.slug || ""}
          required
          aria-invalid={Boolean(errors.slug)}
          aria-describedby={errors.slug ? "slug-error" : "slug-help"}
          onChange={(e) => handleInputChange("slug", e.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""))}
          className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-theme-color text-sm sm:text-base ${errors.slug ? "border-red-500" : "border-gray-300"}`}
        />
        <p id="slug-help" className="mt-1 text-xs text-gray-500">Used in the public product URL.</p>
        {errors.slug && <p id="slug-error" role="alert" className="text-red-500 text-sm">{errors.slug}</p>}
      </div>

      <div>
        <label htmlFor="short-description" className="block text-sm font-medium text-gray-700 mb-2">Short description</label>
        <textarea
          id="short-description"
          value={formData.shortDescription || ""}
          onChange={(e) => handleInputChange("shortDescription", e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-theme-color text-sm sm:text-base"
          placeholder="A concise, customer-friendly summary"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
        <textarea
          id="description"
          value={formData.description}
          required
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? "description-error" : undefined}
          onChange={(e) => handleInputChange("description", e.target.value)}
          rows={4}
          className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-theme-color text-sm sm:text-base ${errors.description ? "border-red-500" : "border-gray-300"}`}
        />
        {errors.description && <p id="description-error" role="alert" className="text-red-500 text-sm">{errors.description}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sku" className="block text-sm font-medium text-gray-700 mb-2">Product SKU</label>
          <input
            id="sku"
            type="text"
            value={formData.sku || ""}
            onChange={(e) => handleInputChange("sku", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-theme-color text-sm sm:text-base"
            placeholder="Automatically generated or manual"
          />
        </div>
        <div>
          <label htmlFor="product-type" className="block text-sm font-medium text-gray-700 mb-2">Product type</label>
          <select
            id="product-type"
            value={formData.productType || "physical"}
            onChange={(e) => handleInputChange("productType", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-theme-color text-sm sm:text-base"
          >
            <option value="physical">Physical product</option>
            <option value="digital">Digital product</option>
            <option value="service">Service</option>
            <option value="custom">Custom product</option>
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="visible-characteristics" className="block text-sm font-medium text-gray-700 mb-2">Visible characteristics</label>
        <textarea
          id="visible-characteristics"
          rows={2}
          value={formData.customAttributes?.find((item) => item.name === "Visible characteristics")?.value || ""}
          onChange={(e) => {
            const otherAttributes = (formData.customAttributes || []).filter((item) => item.name !== "Visible characteristics");
            const characteristics = e.target.value.trim();
            handleInputChange("customAttributes", characteristics
              ? [...otherAttributes, { name: "Visible characteristics", value: characteristics }]
              : otherAttributes);
          }}
          className="w-full rounded-md border border-gray-300 px-3 py-2"
          placeholder="Describe visible features only; do not infer specifications"
        />
      </div>

      {/* Categories */}
      <div>
        <div id="product-categories-label" className="mb-2 text-sm font-medium text-gray-700">Categories *</div>
        <div role="group" aria-labelledby="product-categories-label" aria-describedby={errors.category ? "category-error" : undefined} className="space-y-2">
          {categoriesLoading ? (
            <p className="text-sm text-gray-500">Loading categories...</p>
          ) : (
            categories.map(cat => (
              <label key={cat.id} className="flex items-center">
                <input
                  name="product-categories"
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? "category-error" : undefined}
                  type="checkbox"
                  checked={formData.categories.includes(cat.name)}
                  onChange={(e) => {
                    const categoryName = cat.name;
                    const newCategories = e.target.checked
                      ? [...formData.categories, categoryName]
                      : formData.categories.filter(c => c !== categoryName);
                    handleInputChange("categories", newCategories);
                  }}
                  className="w-4 h-4 text-theme-color bg-gray-100 border-gray-300 focus:ring-theme-color focus:ring-2 accent-theme-color"
                />
                <span className="ml-2 text-sm text-gray-900">{cat.name}</span>
              </label>
            ))
          )}
          <button
            type="button"
            onClick={() => setShowAddCategoryForm(true)}
            className="flex items-center px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-theme-color text-sm"
          >
            <FiPlus className="mr-2 h-4 w-4" />
            Add New Category
          </button>
        </div>

        {showAddCategoryForm && (
          <div className="mt-4 p-3 sm:p-4 border border-gray-200 rounded-lg bg-gray-50">
            <h4 className="text-base sm:text-md font-medium text-gray-900 mb-3">Add New Category</h4>
            <div className="space-y-3">
              <div>
                <label htmlFor="new-category-name" className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  id="new-category-name"
                  type="text"
                  value={categoryFormData.name}
                  onChange={(e) => handleCategoryFormChange("name", e.target.value)}
                  className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-theme-color border-gray-300 text-sm sm:text-base"
                  placeholder="Category name"
                />
              </div>
              <div>
                <label htmlFor="new-category-description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  id="new-category-description"
                  value={categoryFormData.description}
                  onChange={(e) => handleCategoryFormChange("description", e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-theme-color border-gray-300 text-sm sm:text-base"
                  placeholder="Category description"
                />
              </div>
              <div>
                <p className="block text-sm font-medium text-gray-700 mb-1">
                  Category Image
                </p>
                <CldUploadWidget
                  uploadPreset="default_unsigned"
                  onSuccess={(result: any) => {
                    if (result?.info?.secure_url) {
                      setCategoryFormData(prev => ({ ...prev, image: result.info.secure_url }));
                      toast.success("Category image uploaded!");
                    }
                  }}
                  onError={(error) => {
                    console.error("Upload error:", error);
                    toast.error("Failed to upload category image");
                  }}
                  options={{
                    maxFiles: 1,
                    resourceType: "image",
                    folder: "categories"
                  }}
                >
                  {({ open }) => (
                    <button
                      id="new-category-image"
                      type="button"
                      aria-label="Upload category image"
                      onClick={() => open()}
                      className="flex items-center px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-theme-color text-sm"
                    >
                      <FiUpload className="mr-2 h-4 w-4" />
                      Upload Image
                    </button>
                  )}
                </CldUploadWidget>
                {categoryFormData.image && (
                  <div className="mt-2">
                    <CldImage
                      src={categoryFormData.image}
                      alt="Category preview"
                      width={80}
                      height={80}
                      className="w-20 h-20 object-cover border rounded-md"
                    />
                  </div>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={handleAddCategory}
                  disabled={addingCategory}
                  className="w-full sm:w-auto px-4 py-2 bg-theme-color text-white rounded-md hover:bg-theme-color/90 disabled:opacity-50 flex items-center justify-center text-sm sm:text-base"
                >
                  {addingCategory ? (
                    <>
                      <FiLoader className="animate-spin mr-2 h-4 w-4" />
                      Adding...
                    </>
                  ) : (
                    "Add Category"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddCategoryForm(false);
                    setCategoryFormData({ name: "", slug: "", description: "", image: "" });
                  }}
                  disabled={!product}
                  className="w-full sm:w-auto px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
        {errors.category && <p id="category-error" role="alert" className="text-red-500 text-sm">{errors.category}</p>}
      </div>

      {/* Price & Discount */}
      </section>
      <section aria-labelledby="product-pricing-heading" className="space-y-4 rounded-xl border border-gray-200 p-4">
        <div>
          <h2 id="product-pricing-heading" className="text-base font-semibold text-gray-900">Pricing & quotation settings</h2>
          <p className="mt-1 text-sm text-gray-500">Choose whether customers can purchase directly or request a quotation.</p>
        </div>
        <div>
          <label htmlFor="pricing-type" className="block text-sm font-medium text-gray-700 mb-2">Pricing type</label>
          <select
            id="pricing-type"
            value={formData.pricingType || "fixed"}
            onChange={(e) => handleInputChange("pricingType", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-theme-color text-sm sm:text-base"
          >
            <option value="fixed">Fixed price</option>
            <option value="range">Price range</option>
            <option value="request">No regular price</option>
          </select>
        </div>
        {formData.pricingType === "fixed" && <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">Price ({getCurrencySymbol("RWF")}) *</label>
          <input
            id="price"
            type="number"
            step="0.01"
            value={formData.price}
            required
            aria-invalid={Boolean(errors.price)}
            aria-describedby={errors.price ? "price-error" : undefined}
            onChange={(e) => handleInputChange("price", parseFloat(e.target.value) || 0)}
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-theme-color text-sm sm:text-base ${errors.price ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.price && <p id="price-error" role="alert" className="text-red-500 text-sm">{errors.price}</p>}
          <p className="mt-2 text-sm text-gray-600">Final selling price: <strong><PriceFormat amount={fixedFinalPrice} /></strong></p>
        </div>
        <div>
          <label htmlFor="discount" className="block text-sm font-medium text-gray-700 mb-2">Discount (RWF)</label>
          <input
            id="discount"
            type="number"
            step="0.01"
            value={formData.discount}
            aria-invalid={Boolean(errors.discount)}
            aria-describedby={errors.discount ? "discount-error" : undefined}
            onChange={(e) => handleInputChange("discount", parseFloat(e.target.value) || 0)}
            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-theme-color text-sm sm:text-base border-gray-300"
          />
          {errors.discount && <p id="discount-error" role="alert" className="mt-1 text-sm text-red-600">{errors.discount}</p>}
        </div>
      </div>}
        {formData.pricingType === "range" && <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="price-min" className="block text-sm font-medium text-gray-700 mb-2">Minimum price (RWF)</label>
            <input id="price-min" type="number" min="0" step="0.01" value={formData.priceRange?.min ?? 0} onChange={(e)=>handleInputChange("priceRange", {...(formData.priceRange || {min:0,max:0}), min:parseFloat(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-md"/>
          </div>
          <div>
            <label htmlFor="price-max" className="block text-sm font-medium text-gray-700 mb-2">Maximum price (RWF)</label>
            <input id="price-max" type="number" min="0" step="0.01" value={formData.priceRange?.max ?? 0} onChange={(e)=>handleInputChange("priceRange", {...(formData.priceRange || {min:0,max:0}), max:parseFloat(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-md"/>
          </div>
          <div>
            <label htmlFor="range-discount" className="block text-sm font-medium text-gray-700 mb-2">Discount (RWF)</label>
            <input id="range-discount" type="number" min="0" step="0.01" value={formData.discount ?? 0} onChange={(e)=>handleInputChange("discount", parseFloat(e.target.value)||0)} className="w-full px-3 py-2 border border-gray-300 rounded-md" aria-invalid={Boolean(errors.discount)}/>
            {errors.discount && <p role="alert" className="mt-1 text-sm text-red-600">{errors.discount}</p>}
          </div>
          <p className="sm:col-span-3 text-sm text-gray-600">Final selling range: <strong><PriceFormat amount={rangeFinalMin} /> – <PriceFormat amount={rangeFinalMax} /></strong></p>
          {errors.priceRange && <p id="price-range-error" role="alert" className="sm:col-span-3 text-sm text-red-600">{errors.priceRange}</p>}
        </div>}
        {formData.pricingType === "request" && <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">This product will display <strong>Price on Request</strong>. Add to Cart will be disabled and customers can add it to a quotation.</div>}
      </section>

      {/* Stock & Availability */}
      <section aria-labelledby="product-stock-heading" className="space-y-4 rounded-xl border border-gray-200 p-4">
        <div>
          <h2 id="product-stock-heading" className="text-base font-semibold text-gray-900">Inventory & stock management</h2>
          <p className="mt-1 text-sm text-gray-500">Manage availability, low-stock alerts, and backorders.</p>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={formData.enableStockManagement !== false} onChange={(e)=>handleInputChange("enableStockManagement",e.target.checked)} className="h-4 w-4 accent-theme-color"/>
          Enable stock management
        </label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-2">Stock</label>
          <input
            id="stock"
            type="number"
            value={formData.stock}
            onChange={(e) => handleInputChange("stock", parseInt(e.target.value) || 0)}
            disabled={formData.isUnlimitedStock}
            aria-invalid={Boolean(errors.stock)}
            aria-describedby={errors.stock ? "stock-error" : undefined}
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-theme-color text-sm sm:text-base ${errors.stock ? "border-red-500" : "border-gray-300"}`}
          />
          {errors.stock && <p id="stock-error" role="alert" className="text-red-500 text-sm">{errors.stock}</p>}
          <label className="mt-2 flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={formData.isUnlimitedStock === true}
              onChange={(e) => handleInputChange("isUnlimitedStock", e.target.checked)}
              className="h-4 w-4 accent-theme-color"
            />
            Unlimited stock
          </label>
        </div>
        <div>
          <label htmlFor="low-stock" className="block text-sm font-medium text-gray-700 mb-2">Low stock threshold</label>
          <input id="low-stock" type="number" min="0" value={formData.lowStockThreshold ?? 5} disabled={formData.enableStockManagement === false} onChange={(e)=>handleInputChange("lowStockThreshold",parseInt(e.target.value)||0)} className="w-full px-3 py-2 border border-gray-300 rounded-md"/>
          <label className="mt-2 flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={formData.allowBackorders === true} onChange={(e)=>handleInputChange("allowBackorders",e.target.checked)} className="h-4 w-4 accent-theme-color"/>
            Allow backorders
          </label>
          <label htmlFor="stock-status" className="mt-3 block text-sm font-medium text-gray-700 mb-2">Stock status</label>
          <select id="stock-status" value={formData.stockStatus || "in_stock"} onChange={(e)=>handleInputChange("stockStatus",e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md">
            <option value="in_stock">In stock</option>
            <option value="out_of_stock">Out of stock</option>
            <option value="preorder">Pre-order</option>
            <option value="backorder">Backorder</option>
          </select>
        </div>
        <div>
          <label htmlFor="minimumOrderQuantity" className="block text-sm font-medium text-gray-700 mb-2">Minimum Order Quantity</label>
          <input
            id="minimumOrderQuantity"
            type="number"
            value={formData.minimumOrderQuantity}
            onChange={(e) => handleInputChange("minimumOrderQuantity", parseInt(e.target.value) || 1)}
            disabled={formData.isUnlimitedMinimumOrderQuantity}
            aria-invalid={Boolean(errors.minimumOrderQuantity)}
            aria-describedby={errors.minimumOrderQuantity ? "minimum-order-quantity-error" : undefined}
            className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-theme-color text-sm sm:text-base border-gray-300"
          />
          {errors.minimumOrderQuantity && (
            <p id="minimum-order-quantity-error" role="alert" className="text-red-500 text-sm">{errors.minimumOrderQuantity}</p>
          )}
          <label className="mt-2 flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={formData.isUnlimitedMinimumOrderQuantity === true}
              onChange={(e) =>
                handleInputChange("isUnlimitedMinimumOrderQuantity", e.target.checked)
              }
              className="h-4 w-4 accent-theme-color"
            />
            No minimum quantity
          </label>
        </div>
      </div>
      </section>

      {/* TAGS INPUT */}
      <div>
        <label htmlFor="product-tags" className="block text-sm font-medium text-gray-700">Tags</label>

        <div className="flex flex-wrap gap-2 mb-2">
          {formData.tags.map((tag, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 px-3 py-1 text-xs bg-theme-color/10 text-theme-color rounded-full group hover:bg-theme-color/20 transition-colors"
            >
              {tag}
              <button
                type="button"
                onClick={() => {
                  const newTags = formData.tags.filter((_, index) => index !== i);
                  handleInputChange("tags", newTags);
                }}
                className="ml-1 hover:bg-theme-color/30 rounded-full p-0.5 opacity-60 group-hover:opacity-100 transition-opacity"
                title={`Remove ${tag}`}
                aria-label={`Remove tag ${tag}`}
              >
                <FiX className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>

        <input
          id="product-tags"
          type="text"
          value={tagInput}
          onChange={(e) => {
            const val = e.target.value;

            // Comma detected → add tag
            if (val.includes(",")) {
              const parts = val.split(",").map(t => t.trim()).filter(Boolean);
              const newTags = [...formData.tags, ...parts];

              // remove duplicates
              const unique = [...new Set(newTags)];

              handleInputChange("tags", unique);
              setTagInput("");
            } else {
              setTagInput(val);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (tagInput.trim() !== "") {
                const newTags = [...formData.tags, tagInput.trim()];
                handleInputChange("tags", [...new Set(newTags)]);
                setTagInput("");
              }
            }
          }}
          className="w-full px-3 py-2 border rounded-md"
          placeholder="Type tag and press comma or enter"
        />
      </div>

      {/* COLORS INPUT */}
      <div>
        <label htmlFor="product-colors" className="block text-sm font-medium text-gray-700">Colors</label>

        <div className="flex flex-wrap gap-2 mb-2">
          {formData.colors.map((color, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 px-3 py-1 text-xs bg-green-100 text-green-700 rounded-full group hover:bg-green-200 transition-colors"
            >
              {color}
              <button
                type="button"
                onClick={() => {
                  const newColors = formData.colors.filter((_, index) => index !== i);
                  handleInputChange("colors", newColors);
                }}
                className="ml-1 hover:bg-green-300 rounded-full p-0.5 opacity-60 group-hover:opacity-100 transition-opacity"
                title={`Remove ${color}`}
                aria-label={`Remove color ${color}`}
              >
                <FiX className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>

        <input
          id="product-colors"
          type="text"
          value={colorInput}
          onChange={(e) => {
            const val = e.target.value;

            // Comma detected → add color
            if (val.includes(",")) {
              const parts = val.split(",").map(c => c.trim()).filter(Boolean);
              const newColors = [...formData.colors, ...parts];

              // remove duplicates
              const unique = [...new Set(newColors)];

              handleInputChange("colors", unique);
              setColorInput("");
            } else {
              setColorInput(val);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (colorInput.trim() !== "") {
                const newColors = [...formData.colors, colorInput.trim()];
                handleInputChange("colors", [...new Set(newColors)]);
                setColorInput("");
              }
            }
          }}
          className="w-full px-3 py-2 border rounded-md"
          placeholder="Type color and press comma or enter"
        />
      </div>

      <div>
        <label htmlFor="product-materials" className="block text-sm font-medium text-gray-700">Materials</label>
        <input
          id="product-materials"
          value={(formData.materials || []).join(", ")}
          onChange={(e) => handleInputChange("materials", e.target.value.split(",").map((value) => value.trim()).filter(Boolean))}
          className="w-full px-3 py-2 border border-gray-300 rounded-md"
          placeholder="Only list materials that can be reasonably identified"
        />
      </div>

      {/* Dimensions & Weight */}
      <section aria-labelledby="product-measurements-heading" className="space-y-4 rounded-xl border border-gray-200 p-4">
        <div className="mb-2">
        <h2 id="product-measurements-heading" className="text-base font-semibold text-gray-900">Dimensions & weight</h2>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
        <input type="checkbox" checked={formData.hasNoDimensionsOrWeight === true} onChange={(e)=>handleInputChange("hasNoDimensionsOrWeight",e.target.checked)} className="h-4 w-4 accent-theme-color"/>
        This product doesn&apos;t have dimensions or weight information
        </label>
        {formData.hasNoDimensionsOrWeight !== true && <>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div>
            <label htmlFor="product-dimension-length" className="block text-xs text-gray-600 mb-1">Length</label>
            <input id="product-dimension-length" type="number" step="0.01" value={formData.dimensions.length || 0} onChange={(e)=>handleInputChange("dimensions.length",parseFloat(e.target.value)||0)} className="w-full px-3 py-2 border rounded-md"/>
          </div>
          <div>
          <label htmlFor="product-weight" className="block text-xs text-gray-600 mb-1">Weight (kg)</label>
            <input
            id="product-weight"
              type="number"
              step="0.01"
              value={formData.weight}
              onChange={(e) => handleInputChange("weight", parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-theme-color"
            />
          </div>
          {(['width', 'height'] as (keyof ProductType['dimensions'])[]).map(d => (
            <div key={d}>
              <label htmlFor={`product-dimension-${d}`} className="block text-xs text-gray-600">{d.charAt(0).toUpperCase() + d.slice(1)}</label>
              <input
                id={`product-dimension-${d}`}
                type="number"
                step="0.01"
                value={formData.dimensions[d]}
                onChange={(e) => handleDimensionChange(d, parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-theme-color"
              />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label htmlFor="dimension-unit" className="block text-sm font-medium text-gray-700 mb-1">Dimension unit</label><select id="dimension-unit" value={formData.dimensionUnit || "cm"} onChange={(e)=>handleInputChange("dimensionUnit",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"><option value="mm">mm</option><option value="cm">cm</option><option value="m">m</option><option value="in">inches</option></select></div>
          <div><label htmlFor="weight-unit" className="block text-sm font-medium text-gray-700 mb-1">Weight unit</label><select id="weight-unit" value={formData.weightUnit || "kg"} onChange={(e)=>handleInputChange("weightUnit",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"><option value="g">g</option><option value="kg">kg</option><option value="lb">lb</option></select></div>
        </div>
        </>}
      </section>


      {/* IMAGES UPLOAD */}
      <div>
        <h3 className="mb-2 text-sm font-medium text-gray-700">Product images & media</h3>
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div><label htmlFor="main-image-alt" className="block text-xs font-medium text-gray-700 mb-1">Main image alt text</label><input id="main-image-alt" type="text" value={formData.imageAltText || ""} onChange={(e)=>handleInputChange("imageAltText",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"/></div>
          <div><label htmlFor="product-video" className="block text-xs font-medium text-gray-700 mb-1">Optional product video URL</label><input id="product-video" type="url" value={formData.videoUrl || ""} onChange={(e)=>handleInputChange("videoUrl",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"/></div>
          <div><label htmlFor="product-360" className="block text-xs font-medium text-gray-700 mb-1">Optional 360/3D view URL</label><input id="product-360" type="url" value={formData.view360Url || ""} onChange={(e)=>handleInputChange("view360Url",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"/></div>
        </div>

        <div className="mb-4 rounded-lg border border-theme-color/30 bg-theme-color/5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium text-gray-900">AI product suggestions</p>
              <p className="mt-1 text-sm text-gray-600">
                Analyze up to three uploaded product photos. Review and edit suggestions before applying them.
              </p>
            </div>
            <button
              type="button"
              onClick={generateDescriptions}
              disabled={generatingDescriptions || !(formData.images.length || formData.thumbnail)}
              className="inline-flex items-center rounded-md bg-theme-color px-4 py-2 text-sm font-semibold text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-theme-color focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {generatingDescriptions ? (
                <><FiLoader className="mr-2 h-4 w-4 animate-spin" />Analyzing product images...</>
              ) : (
                <><FiZap className="mr-2 h-4 w-4" />{aiSuggestions ? "Regenerate" : "Generate with AI"}</>
              )}
            </button>
          </div>
          <p aria-live="polite" role="status" className="sr-only">
            {generatingDescriptions ? "Analyzing product images..." : ""}
          </p>
        </div>

        {aiSuggestions && (
          <section aria-labelledby="ai-suggestions-heading" className="mb-4 space-y-4 rounded-lg border border-gray-200 bg-white p-4">
            <div>
              <h4 id="ai-suggestions-heading" className="font-semibold text-gray-900">Review AI suggestions</h4>
              <p className="mt-1 text-sm text-gray-600">These suggestions are not saved until you apply them and submit the product form.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ai-title" className="mb-1 block text-sm font-medium text-gray-700">Product title</label>
                <input id="ai-title" value={aiSuggestions.title} onChange={(e) => updateAiSuggestion("title", e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              </div>
              <div>
                <label htmlFor="ai-brand" className="mb-1 block text-sm font-medium text-gray-700">Suggested brand</label>
                <input id="ai-brand" value={aiSuggestions.brand} onChange={(e) => updateAiSuggestion("brand", e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" placeholder="Leave blank if not identifiable" />
              </div>
              <div>
                <label htmlFor="ai-category" className="mb-1 block text-sm font-medium text-gray-700">Suggested category</label>
                <input id="ai-category" value={aiSuggestions.category} onChange={(e) => updateAiSuggestion("category", e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              </div>
              <div>
                <label htmlFor="ai-type" className="mb-1 block text-sm font-medium text-gray-700">Product type</label>
                <input id="ai-type" value={aiSuggestions.productType} onChange={(e) => updateAiSuggestion("productType", e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ai-short-description" className="mb-1 block text-sm font-medium text-gray-700">Short description</label>
                <textarea id="ai-short-description" rows={2} value={aiSuggestions.shortDescription} onChange={(e) => updateAiSuggestion("shortDescription", e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ai-description" className="mb-1 block text-sm font-medium text-gray-700">Full description</label>
                <textarea id="ai-description" rows={4} value={aiSuggestions.description} onChange={(e) => updateAiSuggestion("description", e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              </div>
              {([
                ["tags", "Tags / keywords"],
                ["colors", "Visible colors"],
                ["materials", "Suggested materials"],
                ["characteristics", "Visible characteristics"],
                ["seoKeywords", "SEO keywords"],
              ] as const).map(([key, label]) => (
                <div key={key}>
                  <label htmlFor={`ai-${key}`} className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
                  <input
                    id={`ai-${key}`}
                    value={aiSuggestions[key].join(", ")}
                    onChange={(e) => updateAiSuggestion(key, e.target.value.split(",").map((value) => value.trim()).filter(Boolean))}
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
              ))}
              <div>
                <label htmlFor="ai-seo-title" className="mb-1 block text-sm font-medium text-gray-700">SEO title</label>
                <input id="ai-seo-title" value={aiSuggestions.seoTitle} onChange={(e) => updateAiSuggestion("seoTitle", e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              </div>
              <div>
                <label htmlFor="ai-image-alt" className="mb-1 block text-sm font-medium text-gray-700">Image alt text</label>
                <input id="ai-image-alt" value={aiSuggestions.imageAltText} onChange={(e) => updateAiSuggestion("imageAltText", e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ai-meta-description" className="mb-1 block text-sm font-medium text-gray-700">SEO meta description</label>
                <textarea id="ai-meta-description" rows={2} value={aiSuggestions.metaDescription} onChange={(e) => updateAiSuggestion("metaDescription", e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={applyAiSuggestions} className="rounded-md bg-theme-color px-4 py-2 text-sm font-medium text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-theme-color focus:ring-offset-2">
                Apply suggestions
              </button>
              <button type="button" onClick={clearAiSuggestions} className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-theme-color focus:ring-offset-2">
                Clear AI Suggestions
              </button>
            </div>
          </section>
        )}

        {/* Images Upload */}
        <div className="mb-4">
          <CldUploadWidget
            uploadPreset="default_unsigned"
            onSuccess={(result: any) => {
              try {
                if (result?.info?.secure_url) {
                  // Use functional update to ensure we have the latest state
                  setFormData(prevFormData => {
                    const newImages = [...prevFormData.images, result.info.secure_url];
                    // Remove duplicates in case of race conditions
                    const uniqueImages = [...new Set(newImages)];
                    const updatedFormData = {
                      ...prevFormData,
                      images: uniqueImages
                    };
                    // Set first image as thumbnail if no thumbnail is set
                    if (!prevFormData.thumbnail && uniqueImages.length === 1) {
                      updatedFormData.thumbnail = result.info.secure_url;
                    }
                    return updatedFormData;
                  });
                  toast.success("Image uploaded successfully!");
                } else {
                  console.error("Upload result missing secure_url:", result);
                  toast.error("Upload failed: Invalid response");
                }
              } catch (error) {
                console.error("Error processing upload result:", error);
                toast.error("Upload failed: Processing error");
              }
            }}
            onError={(error) => {
              console.error("Upload error:", error);
              let errorMessage = "Failed to upload image";
              if (typeof error === 'object' && error !== null) {
                errorMessage = (error as any).message || (error as any).statusText || errorMessage;
              } else if (typeof error === 'string') {
                errorMessage = error;
              }
              toast.error(`Upload failed: ${errorMessage}`);
            }}
            onClose={() => {
              // Reset uploading state when widget closes
              setUploadingImages(false);
            }}
            options={{
              // maxFiles: 10 - formData.images.length, // Adjust max files based on existing images
              resourceType: "image",
              folder: "products/gallery",
              maxFileSize: 10000000, // 10MB limit
            }}
          >
            {({ open }) => (
              <button
                type="button"
                onClick={() => {
                 
                  setUploadingImages(true);
                  open();
                }}
                disabled={uploadingImages}
                className="flex items-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-theme-color disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploadingImages ? (
                  <>
                    <FiLoader className="animate-spin mr-2 h-4 w-4" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <FiUpload className="mr-2 h-4 w-4" />
                    Upload Images ({formData.images.length})
                  </>
                )}
              </button>
            )}
          </CldUploadWidget>
        </div>

        {/* Images Preview Grid */}
        {formData.images.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-700 mb-3">
              Product Images ({formData.images.length})
              {uploadingImages && (
                <span className="ml-2 text-theme-color text-xs">(Uploading...)</span>
              )}
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {formData.images.map((img, i) => (
                <div key={`${img}-${i}`} className="relative group">
                  <CldImage
                    src={img}
                    alt={`Product image ${i + 1}`}
                    width={200}
                    height={200}
                    className="w-full h-32 object-cover border rounded-md shadow-sm"
                  />
                  {/* Radio button for thumbnail selection */}
                  <div className="absolute top-2 left-2 bg-white bg-opacity-90 rounded px-2 py-1">
                    <label className="flex items-center text-xs text-gray-700 cursor-pointer">
                      <input
                        type="radio"
                        name="thumbnail"
                        checked={formData.thumbnail === img}
                        onChange={() => handleInputChange("thumbnail", img)}
                        className="mr-1 w-3 h-3 text-theme-color bg-gray-100 border-gray-300 focus:ring-theme-color focus:ring-2 accent-theme-color"
                      />
                      Set as thumbnail
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteImage(img)}
                    disabled={deletingId === img}
                    className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-700 hover:scale-110"
                    title="Remove image"
                    aria-label={`Remove product image ${i + 1}`}
                  >
                    {deletingId === img ? (
                      <FiLoader className="animate-spin h-3 w-3" />
                    ) : (
                      <FiX className="h-3 w-3" />
                    )}
                  </button>
                </div>
              ))}

            </div>
          </div>
        )}

      </div>
      <section aria-labelledby="product-shipping-heading" className="space-y-4 rounded-xl border border-gray-200 p-4">
        <h2 id="product-shipping-heading" className="text-base font-semibold text-gray-900">Shipping & fulfillment</h2>
        <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={formData.requiresShipping !== false} onChange={(e)=>handleInputChange("requiresShipping",e.target.checked)} className="h-4 w-4 accent-theme-color"/>Requires shipping</label>
        {formData.requiresShipping!==false&&<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><label htmlFor="shipping-class" className="block text-sm font-medium text-gray-700 mb-1">Shipping class</label><input id="shipping-class" value={formData.shippingClass || ""} onChange={(e)=>handleInputChange("shippingClass",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"/></div>
          <div><label htmlFor="processing-time" className="block text-sm font-medium text-gray-700 mb-1">Estimated processing time</label><input id="processing-time" value={formData.estimatedProcessingTime || ""} onChange={(e)=>handleInputChange("estimatedProcessingTime",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"/></div>
          <div><label htmlFor="delivery-info" className="block text-sm font-medium text-gray-700 mb-1">Estimated delivery information</label><input id="delivery-info" value={formData.estimatedDelivery || ""} onChange={(e)=>handleInputChange("estimatedDelivery",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"/></div>
          <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={formData.pickupAvailable === true} onChange={(e)=>handleInputChange("pickupAvailable",e.target.checked)} className="h-4 w-4 accent-theme-color"/>Pickup available</label>
        </div>}
      </section>

      {/* Policies */}
      <section aria-labelledby="product-policies-heading" className="space-y-4 rounded-xl border border-gray-200 p-4">
        <h2 id="product-policies-heading" className="text-base font-semibold text-gray-900">Return policy & warranty</h2>
      <div>
        <label htmlFor="return-policy-type" className="block text-sm font-medium text-gray-700 mb-1">Return policy</label>
        <select id="return-policy-type" value={formData.returnPolicyType || "default"} onChange={(e)=>handleInputChange("returnPolicyType",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"><option value="default">Use default store return policy</option><option value="custom">Custom return policy</option><option value="not_returnable">Not returnable</option></select>
        {formData.returnPolicyType==="custom"&&<input id="product-return-policy" type="text" value={formData.returnPolicy} onChange={(e)=>handleInputChange("returnPolicy",e.target.value)} placeholder="Custom return terms" className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2"/>}
      </div>
      <div>
        <label htmlFor="warranty-type" className="block text-sm font-medium text-gray-700 mb-1">Warranty</label>
        <select id="warranty-type" value={formData.warrantyType || "default"} onChange={(e)=>handleInputChange("warrantyType",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"><option value="default">Use default store warranty</option><option value="custom">Custom warranty information</option><option value="none">No warranty</option></select>
        {formData.warrantyType==="custom"&&<input id="product-warranty" type="text" value={formData.warrantyInformation} onChange={(e)=>handleInputChange("warrantyInformation",e.target.value)} placeholder="Custom warranty details" className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2"/>}
      </div>
      </section>
      <div className="hidden">
        <label htmlFor="product-return-policy-legacy" className="block text-sm font-medium text-gray-700">Legacy return policy</label>
        <input
          id="product-return-policy-legacy"
          type="text"
          value={formData.returnPolicy}
          onChange={(e) => handleInputChange("returnPolicy", e.target.value)}
          className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-theme-color"
        />
      </div>

      <div>
        <label htmlFor="product-warranty-legacy" className="block text-sm font-medium text-gray-700">Legacy warranty information</label>
        <input
          id="product-warranty-legacy"
          type="text"
          value={formData.warrantyInformation}
          onChange={(e) => handleInputChange("warrantyInformation", e.target.value)}
          className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-theme-color"
        />
      </div>

      <section aria-labelledby="product-seo-heading" className="space-y-4 rounded-xl border border-gray-200 p-4">
        <h2 id="product-seo-heading" className="text-base font-semibold text-gray-900">SEO & search optimization</h2>
        <div className={`rounded-lg border p-3 text-sm ${seoWarnings.length ? "border-amber-300 bg-amber-50 text-amber-900" : "border-emerald-300 bg-emerald-50 text-emerald-900"}`} role="status">
          <strong>{seoWarnings.length ? `SEO review needed (${seoWarnings.length})` : "SEO basics covered"}</strong>
          {seoWarnings.length > 0 && <ul className="mt-1 list-disc pl-5">{seoWarnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>}
          {!formData.seoTitle?.trim() && <p className="mt-1">The product name will be used as the SEO title.</p>}
          {!formData.metaDescription?.trim() && <p>The product description will be used as the search description.</p>}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><label htmlFor="seo-title" className="block text-sm font-medium text-gray-700 mb-1">SEO title</label><input id="seo-title" value={formData.seoTitle || ""} onChange={(e)=>handleInputChange("seoTitle",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"/></div>
          <div><label htmlFor="canonical-url" className="block text-sm font-medium text-gray-700 mb-1">Canonical URL</label><input id="canonical-url" type="url" value={formData.canonicalUrl || ""} onChange={(e)=>handleInputChange("canonicalUrl",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"/></div>
        </div>
        <div><label htmlFor="meta-description" className="block text-sm font-medium text-gray-700 mb-1">Meta description</label><textarea id="meta-description" rows={3} value={formData.metaDescription || ""} onChange={(e)=>handleInputChange("metaDescription",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"/></div>
        <div><label htmlFor="seo-keywords" className="block text-sm font-medium text-gray-700 mb-1">SEO keywords</label><input id="seo-keywords" value={(formData.seoKeywords || []).join(", ")} onChange={(e)=>handleInputChange("seoKeywords",e.target.value.split(",").map(v=>v.trim()).filter(Boolean))} placeholder="gift, custom, occasion" className="w-full rounded-md border border-gray-300 px-3 py-2"/></div>
        <div><label htmlFor="social-sharing-image" className="block text-sm font-medium text-gray-700 mb-1">Social sharing image URL</label><input id="social-sharing-image" type="url" value={formData.socialSharingImage || ""} onChange={(e)=>handleInputChange("socialSharingImage",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"/></div>
        <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={formData.seoIndexable !== false} onChange={(e)=>handleInputChange("seoIndexable",e.target.checked)} className="h-4 w-4 accent-theme-color"/>Allow search engines to index this product</label>
        <details className="rounded-lg border border-gray-200 p-3">
          <summary className="cursor-pointer text-sm font-medium text-gray-800">French and Kinyarwanda content and search metadata</summary>
          <p className="mt-2 text-xs text-gray-600">Add complete translations. Empty translations use the existing English fallback and are not advertised as separate language pages.</p>
          {(["fr", "rw"] as const).map((language) => (
            <fieldset key={language} className="mt-4 grid grid-cols-1 gap-3 border-t border-gray-200 pt-3 sm:grid-cols-2">
              <legend className="px-1 text-sm font-semibold text-gray-800">{language === "fr" ? "French" : "Kinyarwanda"}</legend>
              {(["title", "description", "seoTitle", "metaDescription"] as const).map((field) => (
                <label key={field} className="text-xs font-medium capitalize text-gray-700">{field.replace(/([A-Z])/g, " $1")}
                  <textarea rows={field.includes("description") || field === "metaDescription" ? 3 : 1} value={formData.localizedContent?.[language]?.[field] || ""} onChange={(event) => setFormData((current) => ({ ...current, localizedContent: { ...current.localizedContent, [language]: { ...current.localizedContent?.[language], [field]: event.target.value } } }))} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
                </label>
              ))}
            </fieldset>
          ))}
        </details>
      </section>

      {/* STATUSES */}
      <section aria-labelledby="product-status-heading" className="space-y-4 rounded-xl border border-gray-200 p-4">
        <h2 id="product-status-heading" className="text-base font-semibold text-gray-900">Visibility & status</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label htmlFor="product-status" className="block text-sm font-medium text-gray-700 mb-1">Product status</label><select id="product-status" value={formData.productStatus || "draft"} onChange={(e)=>handleInputChange("productStatus",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"><option value="draft">Draft</option><option value="published">Published</option><option value="scheduled">Scheduled</option><option value="unpublished">Unpublished</option><option value="archived">Archived</option></select></div>
          <div><label htmlFor="product-visibility" className="block text-sm font-medium text-gray-700 mb-1">Visibility</label><select id="product-visibility" value={formData.visibility || "public"} onChange={(e)=>handleInputChange("visibility",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"><option value="public">Public</option><option value="private">Private</option><option value="hidden">Hidden from catalog</option></select></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={formData.isNewArrival === true} onChange={(e)=>handleInputChange("isNewArrival",e.target.checked)} className="h-4 w-4 accent-theme-color"/>New arrival</label>
          <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={formData.isBestSeller === true} onChange={(e)=>handleInputChange("isBestSeller",e.target.checked)} className="h-4 w-4 accent-theme-color"/>Best seller</label>
        </div>
        <div>
          <label htmlFor="display-priority" className="block text-sm font-medium text-gray-700 mb-1">Display priority / sort order</label>
          <input id="display-priority" type="number" value={formData.displayPriority ?? 0} onChange={(e)=>handleInputChange("displayPriority",parseInt(e.target.value)||0)} className="w-full max-w-xs rounded-md border border-gray-300 px-3 py-2"/>
        </div>
        <div>
          <label htmlFor="publish-date" className="block text-sm font-medium text-gray-700 mb-1">Optional publish date</label>
          <input id="publish-date" type="datetime-local" value={formData.publishDate ? formData.publishDate.slice(0,16) : ""} onChange={(e)=>handleInputChange("publishDate",e.target.value ? new Date(e.target.value).toISOString() : "")} className="w-full max-w-xs rounded-md border border-gray-300 px-3 py-2" aria-invalid={Boolean(errors.publishDate)}/>
          {errors.publishDate && <p role="alert" className="mt-1 text-sm text-red-600">{errors.publishDate}</p>}
        </div>
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => handleInputChange("isActive", e.target.checked)}
              className="w-4 h-4 text-theme-color bg-gray-100 border-gray-300 focus:ring-theme-color focus:ring-2 accent-theme-color"
            />
            <span className="ml-2 text-sm font-medium text-gray-700">Active</span>
          </label>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.isFeatured}
              onChange={(e) => handleInputChange("isFeatured", e.target.checked)}
              className="w-4 h-4 text-theme-color bg-gray-100 border-gray-300 focus:ring-theme-color focus:ring-2 accent-theme-color"
            />
            <span className="ml-2 text-sm font-medium text-gray-700">Featured</span>
          </label>
        </div>
      </section>

      <section aria-labelledby="product-admin-notes-heading" className="space-y-4 rounded-xl border border-gray-200 p-4">
        <h2 id="product-admin-notes-heading" className="text-base font-semibold text-gray-900">Administrative notes</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><label htmlFor="supplier-reference" className="block text-sm font-medium text-gray-700 mb-1">Supplier reference</label><input id="supplier-reference" value={formData.supplierReference || ""} onChange={(e)=>handleInputChange("supplierReference",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"/></div>
          <div><label htmlFor="internal-reference" className="block text-sm font-medium text-gray-700 mb-1">Internal product reference</label><input id="internal-reference" value={formData.internalProductReference || ""} onChange={(e)=>handleInputChange("internalProductReference",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2"/></div>
        </div>
        <div><label htmlFor="internal-notes" className="block text-sm font-medium text-gray-700 mb-1">Internal notes</label><textarea id="internal-notes" rows={4} value={formData.internalNotes || ""} onChange={(e)=>handleInputChange("internalNotes",e.target.value)} className="w-full rounded-md border border-gray-300 px-3 py-2" placeholder="Private notes visible only to administrators"/></div>
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 pt-6 border-t">
        <button type="button" onClick={() => { setFormData(prev => ({ ...prev, productStatus:"draft", isActive:false })); window.setTimeout(()=>document.querySelector<HTMLFormElement>("form")?.requestSubmit(),0); }} disabled={loading} className="w-full sm:w-auto px-4 sm:px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:opacity-50">
          Save as Draft
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="w-full sm:w-auto px-4 sm:px-6 py-2 border rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || addingCategory}
          className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-theme-color text-white rounded-md disabled:opacity-50 flex items-center justify-center text-sm sm:text-base"
        >
          {loading ? (
            <>
              <FiLoader className="animate-spin mr-2 h-4 w-4" />
              Saving...
            </>
          ) : product ? "Update Product" : "Add Product"}
        </button>
      </div>
    </form>
  );
}
