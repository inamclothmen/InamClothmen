// Comprehensive color mapping utility for luxury men's fabric and fashion colors
export const COLOR_MAP = {
  // Whites & Creams
  "white": "#FFFFFF",
  "pure white": "#FFFFFF",
  "off white": "#FAF9F6",
  "off-white": "#FAF9F6",
  "offwhite": "#FAF9F6",
  "cream": "#FDFBF7",
  "boski": "#F5EFE0",
  "cream boski": "#F5EFE0",
  "golden boski": "#EDE1CA",
  "ivory": "#FFFFF0",
  "milk": "#FDFFF5",
  "bone": "#E3DAC9",
  "vanilla": "#F3E5AB",
  "pastel yellow": "#FFF275",

  // Blues
  "dark navy": "#0D1B2A",
  "dark navy blue": "#0A1828",
  "navy": "#001F3F",
  "navy blue": "#0A192F",
  "ice blue": "#A5C9EB",
  "ice-blue": "#A5C9EB",
  "iceblue": "#A5C9EB",
  "light blue": "#87CEEB",
  "gentle sky": "#93B7D8",
  "sky blue": "#87CEEB",
  "royal blue": "#4169E1",
  "blue-cyan": "#00A8CC",
  "cyan": "#00B4D8",
  "steel blue": "#4682B4",
  "slate blue": "#6A5ACD",
  "midnight blue": "#191970",
  "indigo": "#4B0082",
  "blue": "#2563EB",
  "teal": "#008080",
  "turquoise": "#40E0D0",
  "isle of dreams": "#8DA399",

  // Blacks & Greys
  "black": "#111111",
  "jet black": "#0A0A0A",
  "charcoal": "#36454F",
  "charcoal grey": "#2B2B2B",
  "charcoal gray": "#2B2B2B",
  "grey": "#808080",
  "gray": "#808080",
  "light grey": "#D3D3D3",
  "light gray": "#D3D3D3",
  "dark grey": "#505050",
  "dark gray": "#505050",
  "warm ash": "#A39E93",
  "harbor mist": "#8E9CA3",
  "harbor mist color": "#8E9CA3",
  "rocket metallic": "#4D4B50",
  "slate": "#708090",
  "slate grey": "#708090",
  "steel": "#71797E",
  "steel grey": "#71797E",
  "zinc": "#7B8B97",
  "silver": "#C0C0C0",

  // Earthy Browns, Tans & Golds
  "brown": "#5D4037",
  "dark brown": "#3E2723",
  "wobbegong brown": "#6D4C3D",
  "taupe brown": "#8B8589",
  "taupe": "#8B8589",
  "silken chocolate": "#4A2C11",
  "chocolatey": "#4E2E16",
  "chocolate": "#4A2C11",
  "coffee": "#6F4E37",
  "cookie crumb": "#C2A688",
  "butter bronze": "#C5A059",
  "bronze": "#CD7F32",
  "veranda gold": "#C99700",
  "gold": "#D4AF37",
  "golden": "#D4AF37",
  "court-bouillon": "#BA8759",
  "camel": "#C19A6B",
  "tan": "#D2B48C",
  "beige": "#F5F5DC",
  "khaki": "#C3B091",
  "fawn": "#E5AA70",
  "sand": "#C2B280",
  "skin": "#ECCFB2",
  "almond": "#EFDECD",
  "copper": "#B87333",
  "rust": "#B7410E",

  // Greens
  "green": "#2E7D32",
  "light green": "#90EE90",
  "light sage green": "#99B898",
  "sage green": "#99B898",
  "sage": "#9CB071",
  "olive": "#556B2F",
  "olive green": "#556B2F",
  "mint": "#98FF98",
  "mint green": "#98FF98",
  "pista": "#93C572",
  "pista green": "#93C572",
  "pistachio": "#93C572",
  "bottle green": "#004B23",
  "emerald": "#50C878",
  "emerald green": "#50C878",
  "sea green": "#2E8B57",
  "army green": "#4B5320",

  // Reds, Maroons & Pinks
  "maroon": "#800000",
  "dark maroon": "#5C0000",
  "burgundy": "#800020",
  "wine": "#722F37",
  "plum": "#8E4585",
  "red": "#DC2626",
  "crimson": "#DC143C",
  "tea pink": "#E8A598",
  "pink": "#FFC0CB",
  "light lavender": "#E6E6FA",
  "lavender": "#E6E6FA",
  "lilac": "#C8A2C8",
  "purple": "#800080",
  "violet": "#EE82EE",
  "magenta": "#FF00FF",
  "peach": "#FFDAB9",
  "rose": "#FF007F",
  "rose gold": "#B76E79",
  "mustard": "#E1AD01",
  "mustard yellow": "#E1AD01"
};

/**
 * Returns a valid CSS hex code for any color name, with smart fallback.
 * @param {string} colorName 
 * @returns {string} Hex color string
 */
export const getColorHex = (colorName) => {
  if (!colorName || typeof colorName !== "string") return "#CCCCCC";
  
  const raw = colorName.trim();
  if (raw.startsWith("#")) return raw;
  if (raw.startsWith("rgb")) return raw;

  const clean = raw.toLowerCase().replace(/[-_]/g, " ").trim();

  // Direct lookup
  if (COLOR_MAP[clean]) {
    return COLOR_MAP[clean];
  }

  // Check without word 'color' or 'fabric'
  const stripped = clean.replace(/\b(color|colour|fabric|cloth|shade)\b/g, "").trim();
  if (COLOR_MAP[stripped]) {
    return COLOR_MAP[stripped];
  }

  // Keyword substring matching
  if (clean.includes("navy")) return "#0D1B2A";
  if (clean.includes("ice") && clean.includes("blue")) return "#A5C9EB";
  if (clean.includes("sky") || clean.includes("gentle")) return "#87CEEB";
  if (clean.includes("cyan")) return "#00B4D8";
  if (clean.includes("blue")) return "#2563EB";
  if (clean.includes("off white") || clean.includes("offwhite")) return "#FAF9F6";
  if (clean.includes("white")) return "#FFFFFF";
  if (clean.includes("boski")) return "#F5EFE0";
  if (clean.includes("black")) return "#111111";
  if (clean.includes("charcoal")) return "#2B2B2B";
  if (clean.includes("grey") || clean.includes("gray") || clean.includes("ash") || clean.includes("mist")) return "#808080";
  if (clean.includes("pista")) return "#93C572";
  if (clean.includes("mint")) return "#98FF98";
  if (clean.includes("olive")) return "#556B2F";
  if (clean.includes("sage")) return "#99B898";
  if (clean.includes("green")) return "#2E7D32";
  if (clean.includes("chocolate") || clean.includes("coffee")) return "#4A2C11";
  if (clean.includes("cookie") || clean.includes("crumb")) return "#C2A688";
  if (clean.includes("bronze")) return "#C5A059";
  if (clean.includes("gold")) return "#D4AF37";
  if (clean.includes("camel") || clean.includes("fawn") || clean.includes("khaki")) return "#C19A6B";
  if (clean.includes("brown") || clean.includes("taupe")) return "#6D4C3D";
  if (clean.includes("maroon") || clean.includes("burgundy") || clean.includes("wine")) return "#800000";
  if (clean.includes("tea pink") || clean.includes("pink") || clean.includes("peach")) return "#E8A598";
  if (clean.includes("lavender") || clean.includes("lilac") || clean.includes("purple")) return "#C8A2C8";
  if (clean.includes("rust") || clean.includes("red")) return "#B7410E";
  if (clean.includes("yellow") || clean.includes("mustard")) return "#FFF275";

  // Neutral fallback
  return "#D1D5DB";
};
