const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
})

export function formatInr(paise: number) {
  const cents = paise % 100
  const rupees = (paise - cents) / 100
  const fraction = String(cents).padStart(2, '0').replace(/0$/, '')
  return cents ? `${inr.format(rupees)}.${fraction}` : inr.format(rupees)
}

export function parseInr(value: string): number | null {
  const parts = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim())
  if (!parts) return null
  const paise = Number(parts[1]) * 100 + Number((parts[2] ?? '').padEnd(2, '0'))
  return Number.isSafeInteger(paise) ? paise : null
}

export function moneyInputValue(paise: number) {
  const cents = paise % 100
  return `${(paise - cents) / 100}.${String(cents).padStart(2, '0')}`
}
