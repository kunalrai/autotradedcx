require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/genai');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// Initialize Gemini Client
const getClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("API Key not found in environment variables");
    }
    return new GoogleGenerativeAI(apiKey);
};

app.post('/api/analyze', async (req, res) => {
    try {
        console.log('Received request:', req.body);
        const { candles, analysis, currentPrice } = req.body;
        const genAI = getClient();
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash"});

        const recentCandles = candles.slice(-10).map(c =>
            `Time: ${new Date(c.time).toLocaleTimeString()}, Close: ${c.close.toFixed(2)}`
        ).join('\n');

        const prompt = `
        You are a senior crypto technical analyst.
        Analyze the following market data for a trading bot strategy that uses both Range Trading (Supply/Demand) and Trend Trading (EMA Pullbacks).

        Context:
        - Trend: ${analysis.trend}
        - Current Price: ${currentPrice.toFixed(2)}
        - Dynamic Support (EMA 20): ${analysis.ema20.toFixed(2)}
        - Demand Zone (Strong Support): ${analysis.demandZone.bottom.toFixed(2)} - ${analysis.demandZone.top.toFixed(2)}
        - Supply Zone (Strong Resistance): ${analysis.supplyZone.bottom.toFixed(2)} - ${analysis.supplyZone.top.toFixed(2)}

        Recent Price Action (Last 10 candles):
        ${recentCandles}

        Task:
        Provide concise, 2-sentence insights.
        1. If Trending UP: Is the price pulling back to the EMA 20 (Dynamic Support) for a buy?
        2. If Ranging (SIDEWAYS): Is it near the Demand Zone?
        3. If Trending DOWN: Warn against buying unless at deep Demand Zone.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        res.json({ analysis: text });

    } catch (error) {
        console.error("Gemini analysis failed:", error);
        res.status(500).json({ error: "AI Analysis temporarily unavailable. Please check API Key configuration." });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
