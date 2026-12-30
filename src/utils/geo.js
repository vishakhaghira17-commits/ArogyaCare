// Store coordinates: ArogyaCare Pharmacy, Shahnajaf Road, Opp. Civil Hospital Gate 2, Hazratganj, Lucknow
export const STORE_COORDS = {
  lat: 26.8489,
  lon: 80.9462,
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(R * c * 10) / 10
}

export async function reverseGeocode(lat, lon, lang = 'en') {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&addressdetails=1`,
      { headers: { 'Accept-Language': lang === 'hi' ? 'hi,en' : 'en' } }
    )
    if (!res.ok) throw new Error('rate-limited')
    const data = await res.json()
    const addr = data.address || {}
    const area =
      addr.suburb || addr.neighbourhood || addr.road || addr.city_district || addr.town || 'Current Location'
    const city = addr.city || addr.town || addr.state_district || 'Lucknow'
    const pincode = addr.postcode || '226001'
    return { label: area, city, pincode }
  } catch {
    return {
      label: `GPS ${lat.toFixed(3)}, ${lon.toFixed(3)}`,
      city: 'Detected Area',
      pincode: '—',
    }
  }
}

export async function lookupIndianPin(pin) {
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`)
    if (!res.ok) throw new Error('failed')
    const json = await res.json()
    const po = json?.[0]?.PostOffice?.[0]
    if (!po) throw new Error('not-found')
    return {
      label: po.Name || po.Block || po.District,
      city: po.District || po.State,
      state: po.State,
      pincode: pin,
      lat: pin.startsWith('226') ? 26.855 : 26.8467,
      lon: pin.startsWith('226') ? 80.949 : 80.9462,
      isExactGps: false,
      accuracyMeters: null,
    }
  } catch {
    return {
      label: pin === '226001' ? 'Hazratganj' : `PIN Area ${pin}`,
      city: pin.startsWith('226') ? 'Lucknow' : 'Uttar Pradesh',
      state: 'Uttar Pradesh',
      pincode: pin,
      lat: 26.8467,
      lon: 80.9462,
      isExactGps: false,
      accuracyMeters: null,
    }
  }
}

export function getGoogleDirectionsUrl(userLoc) {
  if (userLoc && typeof userLoc.lat === 'number' && typeof userLoc.lon === 'number') {
    return `https://www.google.com/maps/dir/?api=1&origin=${userLoc.lat},${userLoc.lon}&destination=${STORE_COORDS.lat},${STORE_COORDS.lon}`
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${STORE_COORDS.lat},${STORE_COORDS.lon}`
}
