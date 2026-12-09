import { formatCurrency, type CurrencyInfo } from '@/api/ecommerce-api';
/** Keep the store's decimal conversion, then localize its displayed amount. */
export function voteMoney(amount: number, currency: CurrencyInfo | null | undefined): string {
 const formatted = formatCurrency(amount, currency);
 if (currency?.code?.toLowerCase() !== 'idr') return formatted;
 const numeric = formatted.match(/\d+(?:\.\d+)?/);
 if (!numeric) return formatted;
 return `Rp${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(Number(numeric[0]))}`;
}
