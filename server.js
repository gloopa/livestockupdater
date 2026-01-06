import 'dotenv/config'
import http from 'node:http'
import path, { dirname } from 'node:path'
import { fileURLToPath } from 'url'
import fs from 'fs/promises'
import { getResponse } from './utils/getResponse.js'
import { getType } from './utils/getContenttypes.js'
import { getPrice } from './api/stockapi.js'

const PORT = process.env.PORT || 8000
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
console.log(__dirname)

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && !req.url.startsWith('/api/')) {
    try {
      const requestPath = req.url === '/' ? '/index.html' : req.url;
      const cleanPath = requestPath.split('?')[0];
      const filepath = path.join(__dirname, 'public', cleanPath);
      const data = await fs.readFile(filepath); 
      getResponse(res, 200, getType(filepath), data);
    } catch (err) {
      if (err.code === 'ENOENT') {
        return getResponse(res, 404, 'text/html', '<h1>404 - Not Found</h1>');
      }
      console.error('Error:', err);
      return getResponse(res, 500, 'text/html', '<h1>500 - Server Error</h1>');
    }
  } else if (req.url === '/api/price' && req.method === 'GET') { 
    try {
      const data = await getPrice();  
      getResponse(res, 200, 'application/json', JSON.stringify(data));
    } catch (err) {
      console.error('Error fetching price:', err);
      getResponse(res, 500, 'application/json', JSON.stringify({ error: 'Failed to fetch price' }));
    }
  } else if (req.url === '/api/order' && req.method === 'POST') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', async () => {
      let payload;
      try {
        payload = JSON.parse(body);
      } catch {
        return getResponse(
          res,
          400,
          'application/json',
          JSON.stringify({ error: 'Invalid JSON body' })
        );
      }
    
      if (payload == null || typeof payload !== 'object' || Array.isArray(payload)) {
        return getResponse(
          res,
          400,
          'application/json',
          JSON.stringify({ error: 'Body must be a JSON object like { "amount": 100 }' })
        );
      }
      
      if (!('amount' in payload)) {
        return getResponse(
          res,
          400,
          'application/json',
          JSON.stringify({ error: 'Missing required field: amount' })
        );
      }
      
      const amount = Number(payload.amount);
      if (!Number.isFinite(amount)) {
        return getResponse(
          res,
          400,
          'application/json',
          JSON.stringify({ error: 'amount must be a finite number' })
        );
      }
      
      if (amount <= 0) {
        return getResponse(
          res,
          400,
          'application/json',
          JSON.stringify({ error: 'amount must be greater than 0' })
        );
      }
      
      const MAX_AMOUNT = 1_000_000;
      if (amount > MAX_AMOUNT) {
        return getResponse(
          res,
          400,
          'application/json',
          JSON.stringify({ error: `amount must be <= ${MAX_AMOUNT}` })
        );
      }
      
      try {
        const filePath = path.join(__dirname, 'orders.txt');
        const timestamp = new Date().toISOString();
        const line = `${timestamp} | Amount: ${amount}\n`;
        await fs.appendFile(filePath, line, 'utf-8');
        
        getResponse(
          res,
          201,
          'application/json',
          JSON.stringify({ 
            message: 'Order saved successfully',
            amount: amount,
            timestamp: timestamp
          })
        );
      } catch (err) {
        console.error('Error saving order:', err);
        getResponse(
          res,
          500,
          'application/json',
          JSON.stringify({ error: 'Failed to save order' })
        );
      }
    });
  } else {
    getResponse(res, 404, 'application/json', JSON.stringify({ error: 'Route not found' }));
  }
});

server.listen(PORT, () => console.log(`Port connected: ${PORT}`));