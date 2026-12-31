export function getExplicitPriceCurrency(property) {
  const label = typeof property?.priceLabel === 'string' ? property.priceLabel.trim() : '';
  const isCRC = /₡|\bCRC\b/i.test(label);
  const isUSD = /US\$|\$|\bUSD\b/i.test(label);
  if (isCRC === isUSD) return null;
  return isCRC ? 'CRC' : 'USD';
}

export function getPropertyPriceDisplay(property, isEnglish = false) {
  const sourceLabel = typeof property?.priceLabel === 'string' ? property.priceLabel.trim() : '';
  const translatedLabel = isEnglish && typeof property?.translations?.en?.priceLabel === 'string'
    ? property.translations.en.priceLabel.trim()
    : sourceLabel;
  const currency = getExplicitPriceCurrency(property);

  if (currency) {
    const translatedCurrency = getExplicitPriceCurrency({ priceLabel: translatedLabel });
    if (!isEnglish || translatedCurrency === currency) return translatedLabel || sourceLabel;
    return sourceLabel;
  }

  const requestPattern = /consultar precio|precio por consultar|price on request|price to be discussed/i;
  const requestLabel = translatedLabel && requestPattern.test(translatedLabel) ? translatedLabel : sourceLabel;
  if (requestLabel && requestPattern.test(requestLabel)) {
    if (isEnglish && !/price on request|price to be discussed/i.test(requestLabel)) {
      return /\/\s*mes/i.test(requestLabel) ? 'Price on request / month' : 'Price on request';
    }
    if (!isEnglish && !/consultar precio|precio por consultar/i.test(requestLabel)) {
      return /\/\s*month/i.test(requestLabel) ? 'Consultar precio / mes' : 'Consultar precio';
    }
    return requestLabel;
  }

  const hasMonthlyPeriod = /\/\s*(?:mes|month)\b/i.test(sourceLabel);
  if (isEnglish) return hasMonthlyPeriod ? 'Price on request / month' : 'Price on request';
  return hasMonthlyPeriod ? 'Consultar precio / mes' : 'Consultar precio';
}
