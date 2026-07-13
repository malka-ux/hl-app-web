export function calcCascadingDiscount(basePrice: number, discountSteps: number[]): number {
  let price = basePrice
  for (const step of discountSteps) {
    price *= (1 - step / 100)
  }
  return Math.round(price * 100) / 100
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function getMonthName(month: number): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']
  return months[month - 1] || ''
}
