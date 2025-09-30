import React, { useEffect, useState } from 'react';

function App() {
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:4000/api/tokens')
      .then(res => res.json())
      .then(data => {
        setTokens(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Yüklənir...</div>;

  return (
    <div style={{padding: "2rem"}}>
      <h2>Yeni Solana Pump.fun Tokenləri</h2>
      {tokens.map(token => (
        <div key={token.tokenAddress} style={{border:"1px solid #eee", margin:"1rem", padding:"1rem", borderRadius:"7px"}}>
          <h3>{token.name} ({token.symbol})</h3>
          <img src={token.logo} alt={token.symbol} style={{width:40, height:40}} />
          <p>Qiymət (USD): {parseFloat(token.priceUsd).toFixed(8)}</p>
          <p>Likvidlik: {parseInt(token.liquidity).toLocaleString()}</p>
          <p>Yaradılma tarixi: {new Date(token.createdAt).toLocaleString()}</p>
          <a href={`https://solscan.io/token/${token.tokenAddress}`} target="_blank" rel="noopener noreferrer">Solscan-da bax</a>
        </div>
      ))}
    </div>
  );
}

export default App;
