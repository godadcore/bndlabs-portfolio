import { useState } from "react";
import { imageShape, presentImage } from "../../lib/media";

export default function Frame({
  src,
  alt = "",
  variant = "hero",
  allowEmpty = false,
  priority = false,
  fit = "",
}) {
  const resolved = presentImage(src);
  const [shape, setShape] = useState(() => (fit === "shot" ? imageShape(resolved) : ""));

  if (!resolved && !allowEmpty) return null;

  const onLoad = (event) => {
    if (fit !== "shot") return;
    const next = imageShape(resolved, event.currentTarget.naturalWidth, event.currentTarget.naturalHeight);
    if (next) setShape(next);
  };

  return (
    <figure className={`paperFrame is-${variant}${fit ? ` is-${fit}` : ""}${shape ? ` is-${shape}` : ""}`}>
      <span className="paperStage">
        <span className="paperSlab" aria-hidden="true" />
        <span className="paperMat">
          {resolved ? (
            <img
              src={resolved}
              alt={alt}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={priority ? "high" : "auto"}
              onLoad={onLoad}
            />
          ) : (
            <span className="paperFill" />
          )}
          <span className="paperWipe" aria-hidden="true" />
        </span>
      </span>
    </figure>
  );
}
