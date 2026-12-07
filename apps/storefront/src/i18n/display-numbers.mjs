const symbols = { '٫': '.', '٬': ',', '٪': '%' };

/** Display numbers with Western digits, including text imported from Arabic and Persian sources. */
export function westernNumbers(text) {
  return text.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .replace(/[٫٬٪]/g, (symbol) => symbols[symbol]);
}

/** Apply the catalogue's Arabic spelling of the Audemars Piguet collection name. */
export function catalogText(text) {
  return westernNumbers(text).replace(/(كود\s+)11[.,]59(?!\d)/g, (_, prefix) => `${prefix}11,59`);
}
