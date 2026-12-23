/**
 * University inventions: what the network team adds to the patent records.
 *
 * The records themselves are in src/data/inventions.json, which
 * scripts/import-patents.mjs replaces each time it runs. Anything a person
 * writes or confirms goes here instead, so an import never overwrites it.
 *
 * A patent record says who owns an invention, not whether anyone else can use
 * it. Set `availability` only when the owning university's research and
 * innovation team has confirmed it in writing (HANDOFF A9k).
 */
export const inventionFields = {
  life_sciences: "Life sciences",
  medical: "Medical devices and health",
  engineering: "Engineering and materials",
  digital: "Digital and games",
  food_environment: "Food, farming and environment",
} as const;
export type InventionField = keyof typeof inventionFields;

export const availabilityLabels = {
  not_confirmed: "Not confirmed yet",
  open: "Open to a licence or spinout",
  licensed: "Already licensed",
} as const;
export type Availability = keyof typeof availabilityLabels;

export type InventionNote = {
  /** What it does and who it could help, in plain English. */
  summary?: string;
  /** Problems a founder could solve with it. */
  uses?: string[];
  availability?: Availability;
  /** The listing in founder-wanted.ts looking for someone to build this. */
  founderWantedId?: string;
};

/** Keyed by the invention's id in src/data/inventions.json. */
export const inventionNotes: Record<string, InventionNote> = {
  "example-soil-sensor": {
    summary: "Farmers can see when a field needs water or feed without paying for expensive kit. The sensor is printed, so it's cheap enough to use in every field.",
    uses: ["Cut fertiliser and water costs on small farms", "Give co-ops one view across many growers", "Check soil on restoration and tree-planting sites"],
    availability: "open",
    founderWantedId: "example-soil-sensor",
  },
  "example-rehab-game": {
    summary: "Many people stop their exercises once they leave hospital. This game changes with each patient, so the exercises stay possible and worth doing.",
    uses: ["Home exercises after a stroke", "Recovery after a hip or knee operation", "Keeping older people steady on their feet"],
    availability: "open",
    founderWantedId: "example-rehab-game",
  },
  "example-jute-composite": {
    summary: "A building panel made from plant fibre that would otherwise be thrown away. It's strong, and it resists fire without added chemicals.",
    uses: ["Interior walls and partitions", "Exhibition stands and temporary buildings"],
    availability: "open",
  },
  "example-water-treatment": {
    summary: "Medicines pass through people and into rivers. This filter catches the traces first, and it can be cleaned and used again.",
    uses: ["Hospital and care home waste water", "Small rural treatment works"],
    availability: "open",
  },
  "example-wound-dressing": {
    summary: "Nurses can see that a wound is becoming infected without taking the dressing off.",
    availability: "licensed",
  },
};
