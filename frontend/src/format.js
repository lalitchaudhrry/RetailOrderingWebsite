const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 })
const dates = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

export const formatPrice = (value) => rupees.format(value)
export const formatDate = (value) => dates.format(new Date(value))

export const STATUS_LABELS = {
  CONFIRMED: 'Order confirmed',
  PREPARING: 'In the oven',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
}

export const imageUrl = (key) => `/food/${key || 'margherita'}.webp`
