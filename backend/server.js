const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');

const MORALIS_API_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub25jZSI6IjE0NGNjZWIzLTQzYWMtNDIyMi1hNWU3LTRlYjUwNmRkNjFlNCIsIm9yZ0lkIjoiNDcxNjY1IiwidXNlcklkIjoiNDg1MjA1IiwidHlwZUlkIjoiMGZlNzRjOGUtNzc5Yy00NDBmLWExOWMtMTFhZTE4ZWM3ODM3IiwidHlwZSI6IlBST0pFQ1QiLCJpYXQiOjE3NTgzOTU2MjYsImV4cCI6NDkxNDE1NTYyNn0.yzKm-Jw4t-85FUqokF_PQ6F5wkHKmM7t45jE-1wdbf4'; // Moralis API açarı
const TELEGRAM_BOT_TOKEN = '8021286101:AAGiyciV6KiQEGYj4YehSTTw24P-TTYGj7M'; // Telegram bot tokeni
const TELEGRAM_CHAT_ID = '5490094790'; // Mesaj göndəriləcək chat ID
const PORT = 4000;
const LIMIT = 30;
const MIN_LIQUIDITY = 5000;

const app = express();
app.use(cors());

// Telegrama mesaj göndərmək funksiyası
async function sendTelegramMessage(message) {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    const params = {
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'HTML'
    };
    const query = new URLSearchParams(params).toString();
    await fetch(`${url}?${query}`, { method: 'GET' });
}

app.get('/api/tokens', async (req, res) => {
    try {
        const url = `https://solana-gateway.moralis.io/token/mainnet/exchange/pumpfun/new?limit=${LIMIT}`;
        const response = await fetch(url, {
            headers: {
                accept: "application/json",
                "X-API-Key": MORALIS_API_KEY
            }
        });
        const data = await response.json();
        const filtered = data.result.filter(token =>
            token.symbol && token.name && parseFloat(token.liquidity) >= MIN_LIQUIDITY
        );

        // Telegrama yeni tapılan tokenləri göndər
        for (const token of filtered) {
            const message = `<b>Yeni Token Tapıldı!</b>\n` +
                `Ad: ${token.name} (${token.symbol})\n` +
                `Qiymət (USD): ${parseFloat(token.priceUsd).toFixed(8)}\n` +
                `Likvidlik: ${parseInt(token.liquidity).toLocaleString()}\n` +
                `Solscan: https://solscan.io/token/${token.tokenAddress}`;
            await sendTelegramMessage(message);
        }

        res.json(filtered);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Tokenlər alınarkən xəta baş verdi." });
    }
});

app.listen(PORT, () => console.log(`Server ${PORT} portunda işləyir...`));
