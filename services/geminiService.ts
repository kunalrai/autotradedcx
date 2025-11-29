import { GoogleGenAI } from "@google/genai";
import { Candle, MarketAnalysis } from '../types';

// Initialize Gemini Client
// IMPORTANT: Expects process.env.API_KEY to be available.
const getClient = () => {
    if (!process.env.API_KEY) {
        throw new Error("API Key not found");
    }
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const analyzeMarketWithGemini = async (
    candles: Candle[],
    analysis: MarketAnalysis,
    currentPrice: number
): Promise<string> => {
    try {
        const client = getClient();
        
        // Prepare a summarized dataset for the prompt to save tokens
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

        const response = await client.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                thinkingConfig: { thinkingBudget: 0 } // Fast response needed
            }
        });

        return response.text || "Analysis unavailable.";

    } catch (error) {
        console.error("Gemini analysis failed:", error);
        return "AI Analysis temporarily unavailable. Please check API Key configuration.";
    }
};