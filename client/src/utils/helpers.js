// ----------------- FORMAT HELPERS -----------------

// Currency formatting
export const formatCurrency = (value) => {
  if (value == null) return "";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
};

// Date formatting
export const formatDate = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString();
};

// Relative time (e.g., "2 hours ago")
export const formatRelativeTime = (dateString) => {
  if (!dateString) return "";
  const now = new Date();
  const date = new Date(dateString);
  const diff = (now - date) / 1000; // difference in seconds

  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} days ago`;

  return date.toLocaleDateString();
};

// Build full image URL


export const getImageUrl = (path) => {
  if (!path) return "";

  const baseUrl = process.env.REACT_APP_UPLOADS_URL || "http://localhost:5000";

  // If it's already a full URL, return as is
  if (path.startsWith("http")) return path;

  // If the path already starts with /uploads, just append base URL
  if (path.startsWith("/uploads")) return `${baseUrl}${path}`;

  // Otherwise, add /uploads/ manually
  return `${baseUrl}/uploads/${path}`;
};



// Status badge color mapping (Bootstrap)
export const getStatusBadge = (status) => {
  if (!status) return "secondary";
  switch (status.toLowerCase()) {
    case "active":
      return "success";
    case "pending":
      return "warning";
    case "sold":
      return "secondary";
    default:
      return "dark";
  }
};

// ----------------- CONSTANTS -----------------

// Languages for Register.jsx
export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "hi", label: "Hindi" },
  { code: "zh", label: "Chinese" },
];

// Creator categories for Register.jsx
export const CREATOR_CATEGORIES = [
  "Farmer",
  "Recycler",
  "Manufacturer",
  "Consumer",
  "NGO",
  "Government",
];

// Material types for AddListing.jsx
export const MATERIAL_TYPES = [
  "Plastic",
  "Glass",
  "Metal",
  "Paper",
  "Organic",
  "Electronics",
];

// Condition types for AddListing.jsx
export const CONDITION_TYPES = [
  { value: 'raw', label: 'Raw' },
  { value: 'processed', label: 'Processed' },
  { value: 'recycled', label: 'Recycled' },
];

