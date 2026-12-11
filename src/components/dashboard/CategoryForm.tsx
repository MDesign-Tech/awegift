"use client";

import { useState, useEffect, useRef } from "react";
import { FiLoader, FiUpload, FiX } from "react-icons/fi";
import { toast } from "react-hot-toast";
import { CategoryType } from "../../../type";
import { CldUploadWidget, CldImage } from 'next-cloudinary';

// Function to generate slug from name
const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
};

interface CategoryFormProps {
  category?: CategoryType | null;
  onCancel: () => void;
  onSuccess: () => void;
  refetchCategories: () => Promise<void>;
}

export default function CategoryForm({ category, onCancel, onSuccess, refetchCategories }: CategoryFormProps) {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    image: "",
    isFeatured: false,
    seoTitle: "",
    metaDescription: "",
    seoKeywords: "",
    canonicalUrl: "",
    socialSharingImage: "",
    seoIndexable: true,
    localizedContent: { fr: { name: "", description: "", seoTitle: "", metaDescription: "" }, rw: { name: "", description: "", seoTitle: "", metaDescription: "" } },
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || "",
        slug: category.slug || "",
        description: category.description || "",
        image: category.image || "",
        isFeatured: category.isFeatured || false,
        seoTitle: category.seoTitle || "",
        metaDescription: category.metaDescription || "",
        seoKeywords: category.seoKeywords?.join(", ") || "",
        canonicalUrl: category.canonicalUrl || "",
        socialSharingImage: category.socialSharingImage || "",
        seoIndexable: category.seoIndexable !== false,
        localizedContent: {
          fr: { name: category.localizedContent?.fr?.name || "", description: category.localizedContent?.fr?.description || "", seoTitle: category.localizedContent?.fr?.seoTitle || "", metaDescription: category.localizedContent?.fr?.metaDescription || "" },
          rw: { name: category.localizedContent?.rw?.name || "", description: category.localizedContent?.rw?.description || "", seoTitle: category.localizedContent?.rw?.seoTitle || "", metaDescription: category.localizedContent?.rw?.metaDescription || "" },
        },
      });
    }
  }, [category]);

  const seoWarnings = [
    !formData.slug.trim() ? "Add a stable category slug." : "",
    !formData.description.trim() ? "Add category introduction copy." : "",
    formData.metaDescription && formData.metaDescription.length > 160 ? "Meta description is over 160 characters." : "",
    !formData.seoTitle.trim() ? "The category name will be used as the SEO title." : "",
  ].filter(Boolean);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) newErrors.name = "Name is required";
    if (!formData.slug?.trim()) newErrors.slug = "Slug is required";
    if (!formData.description?.trim()) newErrors.description = "Description is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      window.setTimeout(() => {
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      }, 0);
      return;
    }

    setLoading(true);
    try {
      const url = category
        ? `/api/admin/categories/${category.id}`
        : `/api/admin/categories/add`;
      const method = category ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, seoKeywords: formData.seoKeywords.split(",").map((item) => item.trim()).filter(Boolean) }),
      });

      if (response.ok) { 
        await refetchCategories();
        toast.success(category ? "Category updated successfully!" : "Category added successfully!");
        // Close modal after success message is shown
          onSuccess();
      } else {
        const errorData = await response.json();
if (response.status === 401 && errorData.code === 'USER_DELETED') {
  toast.error('Account deleted');
}
 toast.error(errorData.error || `Failed to ${category ? 'update' : 'add'} category`);
      }
    } catch (error) {
      console.error(`Error ${category ? 'updating' : 'adding'} category:`, error);
      toast.error(`Error ${category ? 'updating' : 'adding'} category`);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
      // Auto-generate slug when name changes
      ...(field === "name" && !category && { slug: generateSlug(value) }),
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Basic Information */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Category Information</h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="category-name" className="block text-sm font-medium text-gray-700 mb-2">
              Name *
            </label>
            <input
              id="category-name"
              type="text"
              value={formData.name}
              required
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "category-name-error" : undefined}
              onChange={(e) => handleInputChange("name", e.target.value)}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-theme-color text-sm sm:text-base ${errors.name ? "border-red-500" : "border-gray-300"
                }`}
              placeholder="Category name"
            />
            {errors.name && (
              <p id="category-name-error" role="alert" className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>
          <div>
            <label htmlFor="category-description" className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              id="category-description"
              value={formData.description}
              required
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? "category-description-error" : undefined}
              onChange={(e) => handleInputChange("description", e.target.value)}
              rows={4}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-theme-color text-sm sm:text-base ${errors.description ? "border-red-500" : "border-gray-300"
                }`}
              placeholder="Category description for SEO and UI"
            />
            {errors.description && (
              <p id="category-description-error" role="alert" className="text-red-500 text-sm mt-1">{errors.description}</p>
            )}
          </div>

          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.isFeatured}
                onChange={(e) => setFormData(prev => ({ ...prev, isFeatured: e.target.checked }))}
                className="w-4 h-4 text-theme-color bg-gray-100 border-gray-300 focus:ring-theme-color focus:ring-2 accent-theme-color"
              />
              <span className="ml-2 text-sm font-medium text-gray-700">Mark as Featured</span>
            </label>
          </div>

          <div>
            <p className="block text-sm font-medium text-gray-700 mb-2">Category Image</p>

            {/* Image Upload */}
            <CldUploadWidget
              uploadPreset="default_unsigned"
              onSuccess={(result: any) => {
                if (result?.info?.secure_url) {
                  handleInputChange("image", result.info.secure_url);
                  toast.success("Category image uploaded successfully!");
                }
              }}
              onError={(error) => {
                console.error("Upload error:", error);
                let errorMessage = "Failed to upload category image";
                if (typeof error === 'object' && error !== null) {
                  errorMessage = (error as any).message || (error as any).statusText || errorMessage;
                } else if (typeof error === 'string') {
                  errorMessage = error;
                }
                toast.error(`Upload failed: ${errorMessage}`);
              }}
              options={{
                maxFiles: 1,
                resourceType: "image",
                folder: "categories"
              }}
            >
              {({ open }) => (
                <button
                  type="button"
                  onClick={() => open()}
                  className="flex items-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-theme-color"
                >
                  <FiUpload className="mr-2 h-4 w-4" />
                  Upload Image
                </button>
              )}
            </CldUploadWidget>

            {/* Image Preview */}
            {formData.image && (
              <div className="mt-3">
                <p className="text-xs text-gray-500 mb-2">Preview:</p>
                <div className="relative inline-block">
                  <CldImage
                    src={formData.image}
                    alt="Category Preview"
                    width={120}
                    height={120}
                    className="w-32 h-32 object-cover border rounded-md shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={() => handleInputChange("image", "")}
                    className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700"
                    title="Remove image"
                    aria-label="Remove category image"
                  >
                    <FiX className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Form Actions */}
      <section aria-labelledby="category-seo-heading" className="space-y-4 rounded-xl border border-gray-200 p-4">
        <h3 id="category-seo-heading" className="text-lg font-medium text-gray-900">Search appearance</h3>
        <div className={`rounded-md border p-3 text-sm ${seoWarnings.length ? "border-amber-300 bg-amber-50 text-amber-900" : "border-emerald-300 bg-emerald-50 text-emerald-900"}`} role="status">
          <strong>{seoWarnings.length ? `SEO review needed (${seoWarnings.length})` : "SEO basics covered"}</strong>
          {seoWarnings.length > 0 && <ul className="mt-1 list-disc pl-5">{seoWarnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>}
          <p className="mt-1">A category appears in the sitemap when it has public products.</p>
        </div>
        <label className="block text-sm font-medium text-gray-700">SEO title
          <input value={formData.seoTitle} onChange={(e) => handleInputChange("seoTitle", e.target.value)} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2" />
        </label>
        <label className="block text-sm font-medium text-gray-700">Meta description
          <textarea rows={3} value={formData.metaDescription} onChange={(e) => handleInputChange("metaDescription", e.target.value)} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2" />
          <span className="font-normal text-gray-500">{formData.metaDescription.length}/160 characters</span>
        </label>
        <label className="block text-sm font-medium text-gray-700">Focus topics (comma separated)
          <input value={formData.seoKeywords} onChange={(e) => handleInputChange("seoKeywords", e.target.value)} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2" />
        </label>
        <label className="block text-sm font-medium text-gray-700">Canonical URL (optional, same site only)
          <input type="url" value={formData.canonicalUrl} onChange={(e) => handleInputChange("canonicalUrl", e.target.value)} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2" />
        </label>
        <label className="block text-sm font-medium text-gray-700">Social sharing image URL
          <input type="url" value={formData.socialSharingImage} onChange={(e) => handleInputChange("socialSharingImage", e.target.value)} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2" />
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={formData.seoIndexable} onChange={(e) => setFormData((current) => ({ ...current, seoIndexable: e.target.checked }))} className="h-4 w-4 accent-theme-color" />Allow search engines to index this category</label>
        <details className="rounded-lg border border-gray-200 p-3">
          <summary className="cursor-pointer text-sm font-medium text-gray-800">French and Kinyarwanda content and search metadata</summary>
          <p className="mt-2 text-xs text-gray-600">Provide complete translations before advertising these language versions to search engines.</p>
          {(["fr", "rw"] as const).map((language) => (
            <fieldset key={language} className="mt-4 grid grid-cols-1 gap-3 border-t border-gray-200 pt-3 sm:grid-cols-2">
              <legend className="px-1 text-sm font-semibold text-gray-800">{language === "fr" ? "French" : "Kinyarwanda"}</legend>
              {(["name", "description", "seoTitle", "metaDescription"] as const).map((field) => (
                <label key={field} className="text-xs font-medium capitalize text-gray-700">{field.replace(/([A-Z])/g, " $1")}
                  <textarea rows={field === "description" || field === "metaDescription" ? 3 : 1} value={formData.localizedContent[language][field]} onChange={(event) => setFormData((current) => ({ ...current, localizedContent: { ...current.localizedContent, [language]: { ...current.localizedContent[language], [field]: event.target.value } } }))} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" />
                </label>
              ))}
            </fieldset>
          ))}
        </details>
      </section>

      {/* Form Actions */}
      <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 pt-6 border-t">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="w-full sm:w-auto px-4 sm:px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm sm:text-base"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-theme-color text-white rounded-md hover:bg-theme-color/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm sm:text-base"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <FiLoader className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
              {category ? "Updating..." : "Adding..."}
            </span>
          ) : category ? (
            "Update Category"
          ) : (
            "Add Category"
          )}
        </button>
      </div>
    </form>
  );
}



