const priceDisplay = document.querySelector('.price-display');
const userInput = document.querySelector('.invest-input');
const button = document.querySelector('.invest-btn');

async function GETData() {
  try {
    const res = await fetch('/api/price');
    if (!res.ok) throw new Error('Failed to fetch price');
    const data = await res.json();
    priceDisplay.textContent = `$${data.price.toFixed(2)}`;
  } catch (err) {
    console.error(err);
    priceDisplay.textContent = '—';
  }
}

GETData();
setInterval(GETData, 2500);

async function POSTdata(amount) {
  try {
    const res = await fetch('/api/order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount }),
    });
    
    const data = await res.json();
    
    if (!res.ok) {
      alert(data.error || 'Order failed');
      return;
    }
    
    alert(`Order placed! Amount: $${amount}`); 
    userInput.value = '';
  } catch (err) {
    console.error(err);
    alert('Network error');
  }
}

button.addEventListener('click', () => {
  const amount = Number(userInput.value);
  if (!Number.isFinite(amount) || amount <= 0) {
    alert('Enter a valid amount');
    return;
  }
  POSTdata(amount);
});