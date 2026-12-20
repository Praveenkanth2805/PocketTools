export type BarcodeFormat = "CODE128" | "EAN13" | "CODE39";

export interface EncodedBarcode {
  format: BarcodeFormat;
  value: string;
  /** Binary string of "1" (bar) and "0" (space) modules. */
  bits: string;
  /** Human-readable text to display beneath the bars. */
  label: string;
}

// Standard ISO/IEC 15417 Code 128 bar/space width patterns (indices 0..106).
const CODE128_PATTERNS: readonly string[] = [
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312",
  "132212", "221213", "221312", "231212", "112232", "122132", "122231", "113222",
  "123122", "123221", "223211", "221132", "221231", "213212", "223112", "312131",
  "311222", "321122", "321221", "312212", "322112", "322211", "212123", "212321",
  "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313",
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121",
  "313121", "211331", "231131", "213113", "213311", "213131", "311123", "311321",
  "331121", "312113", "312311", "332111", "314111", "221411", "431111", "111224",
  "111422", "121124", "121421", "141122", "141221", "112214", "112412", "122114",
  "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111",
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112",
  "421211", "212141", "214121", "412121", "111143", "111341", "131141", "114113",
  "114311", "411113", "411311", "113141", "114131", "311141", "411131", "211412",
  "211214", "211232", "2331112",
];

function widthsToBits(widths: string): string {
  let out = "";
  for (let i = 0; i < widths.length; i += 1) {
    const count = Number(widths[i]);
    out += (i % 2 === 0 ? "1" : "0").repeat(count);
  }
  return out;
}

function encodeCode128B(value: string): EncodedBarcode {
  if (!value.length) {
    throw new Error("Enter text or numbers to generate a Code 128 barcode.");
  }

  const codes: number[] = [104]; // Start Code B
  let checksum = 104;

  for (let i = 0; i < value.length; i += 1) {
    const charCode = value.charCodeAt(i);
    if (charCode < 32 || charCode > 126) {
      throw new Error(
        "Code 128B supports standard printable ASCII characters (space to ~).",
      );
    }
    const symbol = charCode - 32;
    codes.push(symbol);
    checksum += symbol * (i + 1);
  }

  codes.push(checksum % 103);
  codes.push(106); // Stop

  const bits = codes.map((code) => widthsToBits(CODE128_PATTERNS[code])).join("");
  return {
    format: "CODE128",
    value,
    bits,
    label: value,
  };
}

// Standard Code 39 patterns (n = narrow, w = wide; alternating bar/space).
const CODE39_TABLE: Record<string, string> = {
  "0": "nnnwwnwnn", "1": "wnnwnnnnw", "2": "nnwwnnnnw", "3": "wnwwnnnnn",
  "4": "nnnwwnnnw", "5": "wnnwwnnnn", "6": "nnwwwnnnn", "7": "nnnwnnwnw",
  "8": "wnnwnnwnn", "9": "nnwwnnwnn", A: "wnnnnwnnw", B: "nnwnnwnnw",
  C: "wnwnnwnnn", D: "nnnnwwnnw", E: "wnnnwwnnn", F: "nnwnwwnnn",
  G: "nnnnnwwnw", H: "wnnnnwwnn", I: "nnwnnwwnn", J: "nnnnwwwnn",
  K: "wnnnnnnww", L: "nnwnnnnww", M: "wnwnnnnwn", N: "nnnnwnnww",
  O: "wnnnwnnwn", P: "nnwnwnnwn", Q: "nnnnnnwww", R: "wnnnnnwwn",
  S: "nnwnnnwwn", T: "nnnnwnwwn", U: "wwnnnnnnw", V: "nwwnnnnnw",
  W: "wwwnnnnnn", X: "nwnnwnnnw", Y: "wwnnwnnnn", Z: "nwwnwnnnn",
  "-": "nwnnnnwnw", ".": "wwnnnnwnn", " ": "nwwnnnwnn", $: "nwnwnwnnn",
  "/": "nwnwnnnwn", "+": "nwnnnwnwn", "%": "nnnwnwnwn", "*": "nwnnwnwnn",
};

function encodeCode39(raw: string): EncodedBarcode {
  const value = raw.toUpperCase().trim();
  if (!value.length) {
    throw new Error("Enter text or numbers to generate a Code 39 barcode.");
  }

  for (const ch of value) {
    if (ch === "*" || !CODE39_TABLE[ch]) {
      throw new Error(
        "Code 39 supports A–Z, 0–9, space, and - . $ / + %.",
      );
    }
  }

  const full = `*${value}*`;
  const parts: string[] = [];

  for (let i = 0; i < full.length; i += 1) {
    const pattern = CODE39_TABLE[full[i]];
    let encoded = "";
    for (let j = 0; j < pattern.length; j += 1) {
      const width = pattern[j] === "w" ? 2 : 1;
      encoded += (j % 2 === 0 ? "1" : "0").repeat(width);
    }
    parts.push(encoded);
  }

  return {
    format: "CODE39",
    value,
    bits: parts.join("0"), // narrow inter-character space
    label: value,
  };
}

// EAN-13 digit encodings
const EAN_L = [
  "0001101", "0011001", "0010011", "0111101", "0100011",
  "0110001", "0101111", "0111011", "0110111", "0001011",
];
const EAN_G = [
  "0100111", "0110011", "0011011", "0100001", "0011101",
  "0111001", "0000101", "0010001", "0001001", "0010111",
];
const EAN_R = [
  "1110010", "1100110", "1101100", "1000010", "1011100",
  "1001110", "1010000", "1000100", "1001000", "1110100",
];
const EAN_PARITY = [
  "LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG",
  "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL",
];

function computeEan13CheckDigit(digits12: string): string {
  let sum = 0;
  for (let i = 0; i < 12; i += 1) {
    const d = Number(digits12[i]);
    sum += i % 2 === 0 ? d : d * 3;
  }
  return String((10 - (sum % 10)) % 10);
}

function encodeEan13(raw: string): EncodedBarcode {
  const digits = raw.replace(/\s+/g, "");
  if (!/^\d{12,13}$/.test(digits)) {
    throw new Error("EAN-13 requires 12 or 13 numeric digits.");
  }

  const base12 = digits.slice(0, 12);
  const check = computeEan13CheckDigit(base12);

  if (digits.length === 13 && digits[12] !== check) {
    throw new Error(
      `Invalid EAN-13 check digit. Expected ${check} at the end (${base12}${check}).`,
    );
  }

  const full = `${base12}${check}`;
  const first = Number(full[0]);
  const parity = EAN_PARITY[first];

  let bits = "101"; // left guard
  for (let i = 1; i <= 6; i += 1) {
    const d = Number(full[i]);
    bits += parity[i - 1] === "L" ? EAN_L[d] : EAN_G[d];
  }
  bits += "01010"; // center guard
  for (let i = 7; i <= 12; i += 1) {
    bits += EAN_R[Number(full[i])];
  }
  bits += "101"; // right guard

  return {
    format: "EAN13",
    value: full,
    bits,
    label: full,
  };
}

export function encodeBarcode(
  value: string,
  format: BarcodeFormat,
): EncodedBarcode {
  switch (format) {
    case "CODE128":
      return encodeCode128B(value);
    case "EAN13":
      return encodeEan13(value);
    case "CODE39":
      return encodeCode39(value);
  }
}

/**
 * Renders an encoded barcode to a crisp PNG data URL via an offscreen canvas.
 */
export function renderBarcodeToDataUrl(barcode: EncodedBarcode): string {
  const moduleWidth = 3;
  const quietModules = 10;
  const barHeight = 140;
  const topPadding = 18;
  const bottomPadding = 38;

  const width = (barcode.bits.length + quietModules * 2) * moduleWidth;
  const height = topPadding + barHeight + bottomPadding;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not render barcode image.");
  }

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "#000000";
  for (let i = 0; i < barcode.bits.length; i += 1) {
    if (barcode.bits[i] === "1") {
      ctx.fillRect(
        (quietModules + i) * moduleWidth,
        topPadding,
        moduleWidth,
        barHeight,
      );
    }
  }

  ctx.font = "600 22px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(barcode.label, width / 2, topPadding + barHeight + 8);

  return canvas.toDataURL("image/png");
}
