export interface ShippingCourierOption {
  courier: string;
  service: string;
  label: string;
  multiplier: number;
}

export interface ShippingConfig {
  default_flat_rate: number;
  free_shipping_threshold: number;
  couriers: ShippingCourierOption[];
  province_rates: Record<string, number>;
}

export const DEFAULT_SHIPPING_CONFIG: ShippingConfig = {
  default_flat_rate: 25000,
  free_shipping_threshold: 0,
  couriers: [
    {
      courier: "JNE",
      service: "REG",
      label: "JNE Regular (2-4 Days)",
      multiplier: 1,
    },
    {
      courier: "J&T",
      service: "EZ",
      label: "J&T Express (2-3 Days)",
      multiplier: 1,
    },
  ],
  province_rates: {
    "DKI Jakarta": 15000,
    "Jawa Barat": 18000,
    Banten: 18000,
    "Jawa Tengah": 22000,
    "DI Yogyakarta": 22000,
    "Jawa Timur": 24000,
    Bali: 28000,
  },
};

export const INDONESIA_PROVINCES = [
  "DKI Jakarta",
  "Jawa Barat",
  "Banten",
  "Jawa Tengah",
  "DI Yogyakarta",
  "Jawa Timur",
  "Bali",
  "Sumatera Utara",
  "Sumatera Barat",
  "Sumatera Selatan",
  "Riau",
  "Kepulauan Riau",
  "Lampung",
  "Kalimantan Barat",
  "Kalimantan Timur",
  "Kalimantan Selatan",
  "Sulawesi Selatan",
  "Sulawesi Utara",
  "Nusa Tenggara Barat",
  "Nusa Tenggara Timur",
  "Other Province",
] as const;

export function calculateShippingCost(
  config: ShippingConfig,
  province: string,
  courier: string,
  service: string,
  subtotalAfterDiscount: number
): number {
  if (
    config.free_shipping_threshold > 0 &&
    subtotalAfterDiscount >= config.free_shipping_threshold
  ) {
    return 0;
  }

  const normalizedProvince = province.trim().toLowerCase();
  let baseRate = config.default_flat_rate;

  for (const [provName, rate] of Object.entries(config.province_rates)) {
    if (provName.toLowerCase() === normalizedProvince) {
      baseRate = Number(rate);
      break;
    }
  }

  const courierOpt = config.couriers.find(
    (c) =>
      c.courier.toLowerCase() === courier.trim().toLowerCase() &&
      c.service.toLowerCase() === service.trim().toLowerCase()
  );

  const multiplier = courierOpt?.multiplier ? Number(courierOpt.multiplier) : 1;
  return Math.max(0, Math.round(baseRate * multiplier));
}
