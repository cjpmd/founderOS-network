/** The site's looks. Grove is the default until SITE_LOOK says otherwise. */
export const looks = {
  grove: { name: "Grove", note: "Warm paper, serif headlines and flat colour, like the established US funds" },
  estuary: { name: "Estuary", note: "Tay blue-green and gold, poster type" },
  valley: { name: "Valley", note: "Stark black and white, like the big US funds" },
  launch: { name: "Launch", note: "Warm and orange, like an accelerator" },
} as const;

export type Look = keyof typeof looks;

export function isLook(v: unknown): v is Look {
  return typeof v === "string" && v in looks;
}

export const defaultLook: Look = isLook(process.env.SITE_LOOK) ? process.env.SITE_LOOK : "grove";

/** Visitors can switch looks only on demo and preview sites. */
export const looksSwitchable = process.env.DEMO_MODE === "true" || process.env.PREVIEW_MODE === "true";
