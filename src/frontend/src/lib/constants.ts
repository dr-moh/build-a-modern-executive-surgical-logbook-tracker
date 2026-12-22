/** External hub the crest links back to. */
export const MAIN_HUB_URL = "https://surgicalinsighthub.app";
export const MAIN_HUB_LABEL = "Main Hub · surgicalinsighthub.app";
export const BRAND_NAME = "Surgical Insights Hub";
export const BRAND_MOTTO = "Dissect. Learn. Dominate.";
export const CREST_SRC = "/assets/brand-crest-logo.png";

/** Training levels offered in the setup form and profile settings. */
export const TRAINING_LEVELS = [
  "PGY-1",
  "PGY-2",
  "PGY-3",
  "PGY-4",
  "PGY-5",
  "PGY-6",
  "Registrar",
  "Fellow",
] as const;

/** Backwards-compatible alias for the training-level list. */
export const PGY_LEVELS = TRAINING_LEVELS;
