
import { useState } from "react";
import { Package } from "lucide-react";

const ProductImage = ({ src, alt, size = "medium" }) => {
  const [hasError, setHasError] = useState(false);

  const dimensions =
    size === "small" ? "h-11 w-11" : "h-14 w-14";

  const iconSize = size === "small" ? 20 : 23;

  if (!src || hasError) {
    return (
      <div
        className={`flex ${dimensions} shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600`}
        aria-label={`No image available for ${alt}`}
      >
        <Package size={iconSize} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      className={`${dimensions} shrink-0 rounded-lg border border-slate-200 object-cover`}
    />
  );
};

export default ProductImage;
