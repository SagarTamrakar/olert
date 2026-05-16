import { Type } from "@google/genai";
import { ai } from "./gemini.js";

const getPrompt = (resolvedPlace, district, state, country) => `
Filter the following news articles.

Keep ONLY news which includes keyword: ${resolvedPlace} and should ONLY be fetching articles published TODAY ONLY.
and is related to the location details below:
District: ${district}(e.g. Rudraprayag)
State: ${state}(e.g. Uttarakhand)
Country: ${country}(e.g. India)

Remove general India news or unrelated cities.
If no news is found related to ${resolvedPlace} or if the news is not published today, return an empty array [].
Return clean JSON as an array of news articles in 
[
{
source: "Local news source name (e.g. Kedarnath News, Rudraprayag news, Dehradun Times).", 
headline: "The headline of the news article.", 
body: "The body of the news article providing specific details about ${resolvedPlace} (e.g. Date and time of opening of Kedarnath dham).", 
link: "The link/source to the full news article."},
date: "Date of the news article in a standard format (e.g. DD-MMM-YYYY)"
}
].
`;

export async function getNewsForCity(resolvedPlace, district, state, country) {
    try {
        const prompt = getPrompt(resolvedPlace, district, state, country);
        const response = await ai.models.generateContent({
            model: process.env.MY_MODEL,
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    // 1. Tell the model you want a top-level list/array
                    type: Type.ARRAY,
                    description: `A list of relevant local news articles found regarding the status of ${resolvedPlace}.`,

                    // 2. Define the schema structure for each individual item inside the array
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            source: {
                                type: Type.STRING,
                                description: 'Local news source name (e.g. Kedarnath News, Rudraprayag news, Dehradun Times).'
                            },
                            headline: {
                                type: Type.STRING,
                                description: 'The headline of the news article.'
                            },
                            body: {
                                type: Type.STRING,
                                description: `The body of the news article providing specific details about ${resolvedPlace} (e.g. Date and time of opening of Kedarnath dham).`
                            },
                            link: {
                                type: Type.STRING,
                                description: 'The link/source to the full news article.'
                            },
                            date: {
                                type: Type.STRING,
                                description: 'Date of the news article in a standard format (e.g. DD-MMM-YYYY).'
                            }
                        },
                        required: ['source', 'headline', 'body', 'link', 'date']
                    }
                }
            },
        });
        const newsData = JSON.parse(response.text);
        return newsData;
    } catch (error) {
        console.error('Error fetching news:', error);
        return { error: error.message };
    }
}
