const PromoCode = require('../models/PromoCode');
const StoreConfig = require('../models/StoreConfig');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const BUILTIN_PROMOS = {
  GREEN10: { code: 'GREEN10', type: 'percent', value: 10, minSubtotal: 0, active: true },
  WELCOME50: { code: 'WELCOME50', type: 'flat', value: 50, minSubtotal: 499, active: true },
  FRIEND50: { code: 'FRIEND50', type: 'flat', value: 50, minSubtotal: 399, active: true },
  PLANT100: { code: 'PLANT100', type: 'flat', value: 100, minSubtotal: 999, active: true },
};

async function resolvePromoDiscount(subtotal, promoCodeRaw) {
  const code = String(promoCodeRaw || '').trim().toUpperCase();
  if (!code) return { promoCode: '', discountAmount: 0 };

  const dbPromo = await PromoCode.findOne({ code, active: true });
  const rule = dbPromo || BUILTIN_PROMOS[code];
  if (!rule) return { promoCode: '', discountAmount: 0 };
  if (subtotal < Number(rule.minSubtotal || 0)) {
    return { promoCode: '', discountAmount: 0, minSubtotal: rule.minSubtotal };
  }

  const rawDiscount =
    rule.type === 'percent'
      ? Math.round((subtotal * Number(rule.value)) / 100)
      : Number(rule.value);
  const discountAmount = Math.min(subtotal, Math.max(0, rawDiscount));
  return { promoCode: discountAmount > 0 ? code : '', discountAmount };
}

const validatePromo = asyncHandler(async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  const subtotal = Number(req.body.subtotal || 0);
  if (!code) throw new ApiError(400, 'Promo code is required.');

  const dbPromo = await PromoCode.findOne({ code, active: true });
  const rule = dbPromo || BUILTIN_PROMOS[code];
  if (!rule) throw new ApiError(404, 'Invalid or expired promo code.');
  if (subtotal < Number(rule.minSubtotal || 0)) {
    throw new ApiError(400, `${code} requires minimum ₹${rule.minSubtotal} subtotal.`);
  }

  const { discountAmount } = await resolvePromoDiscount(subtotal, code);
  res.json({
    success: true,
    data: { code, type: rule.type, value: rule.value, discountAmount },
  });
});

const getStoreConfig = asyncHandler(async (_req, res) => {
  const cfg = await StoreConfig.findOne({ key: 'global' });
  res.json({
    success: true,
    data: {
      announcementText: cfg?.announcementText || '',
      announcementActive: Boolean(cfg?.announcementActive),
    },
  });
});

module.exports = {
  resolvePromoDiscount,
  validatePromo,
  getStoreConfig,
};
