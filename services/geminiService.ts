import { Candle, MarketAnalysis } from '../types';

export const analyzeMarketWithGemini = async (
    candles: Candle[],
    analysis: MarketAnalysis,
    currentPrice: number
): Promise<string> => {
    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ candles, analysis, currentPrice }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to fetch analysis from server');
        }

        const data = await response.json();
        return data.analysis || "Analysis unavailable.";

    } catch (error) {
        console.error("Gemini analysis failed:", error);
        return "AI Analysis temporarily unavailable. Please check API Key configuration.";
    }
};
