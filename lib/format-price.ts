export function formatPrice(value: number, currency: string) {
  const wholeCurrency = ["ARS", "CLP", "JPY"].includes(currency);
  return new Intl.NumberFormat("es-AR", { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: wholeCurrency ? 0 : 2 }).format(value);
}
