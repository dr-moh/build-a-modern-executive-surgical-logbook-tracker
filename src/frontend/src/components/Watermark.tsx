import { BRAND_NAME, CREST_SRC } from "@/lib/constants";

/**
 * Centered fixed crest watermark behind the landing screen and the
 * authenticated workspace. Pointer-events none at z-index 0, soft radial
 * vignette mask, and fully hidden in print (see `.crest-watermark` in
 * index.css). Cards layer above it with a subtle backdrop blur.
 */
export function Watermark() {
  return (
    <div
      className="crest-watermark"
      aria-hidden="true"
      data-ocid="shell.watermark"
    >
      <img src={CREST_SRC} alt="" width={400} height={400} draggable={false} />
      <span className="sr-only">{BRAND_NAME} watermark</span>
    </div>
  );
}
