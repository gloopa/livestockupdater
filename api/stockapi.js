import 'dotenv/config'

export async function getPrice() {
  try {
    const apiKey = process.env.GOLD_API_KEY;
    const symbol = 'XAU';
    const currency = 'USD';
    
    const res = await fetch(`https://www.goldapi.io/api/${symbol}/${currency}`, {
      method: 'GET',
      headers: {
        'x-access-token': apiKey,
        'Content-Type': 'application/json'
      }
    });
    
    if (!res.ok) {
      throw new Error(`API returned ${res.status}`);
    }
    
    const data = await res.json();
    return { //we need to return our own format not provider-> avoids vendor lockin
        price: data.price,
        currency: 'USD',
        unit: 'oz',
        timestamp: data.timestamp
    }
    
  } catch (err) {
    console.error('Error fetching gold price:', err);
    throw err;
  }
}