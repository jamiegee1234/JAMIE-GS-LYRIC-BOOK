export const PresetSchema = {
  name: "Preset",
  type: "object",
  properties: {
    name: {
      type: "string",
      description: "Preset name"
    },
    category: {
      type: "string",
      enum: [
        "vocal",
        "mastering",
        "effects",
        "combined"
      ],
      description: "Preset category"
    },
    description: {
      type: "string",
      description: "Preset description"
    },
    settings: {
      type: "object",
      description: "Audio processing settings for this preset"
    },
    is_ai_generated: {
      type: "boolean",
      default: false,
      description: "Whether this preset was AI-generated"
    },
    usage_count: {
      type: "number",
      default: 0,
      description: "How many times this preset has been used"
    },
    tags: {
      type: "array",
      items: {
        type: "string"
      },
      description: "Tags for categorizing presets"
    }
  },
  required: [
    "name",
    "category",
    "settings"
  ]
};

export interface Preset {
  name: string;
  category: "vocal" | "mastering" | "effects" | "combined";
  description?: string;
  settings: Record<string, any>;
  is_ai_generated?: boolean;
  usage_count?: number;
  tags?: string[];
} 