// Tools
import { eq, ilike } from "drizzle-orm";
import db from "./db/index.js";
import { queryTable } from "./db/schema.js";
import readlineSync from "readline-sync";
import { ai } from "./gemini.js";
import { Type } from "@google/genai";
import { extractLocationFromQuery } from "./tools/extractLocationFromQuery.js";
import { getNewsForCity } from "./getNewsForCity.js";

async function addQuery(query) {
    // Create a new query
    const newQuery = await db.insert(queryTable).values({ username: query.username, topics: query.topics, locations: query.locations, metadata: query.metadata }).returning();
    return newQuery.at(0).id;
}

async function searchQuery(search) {
    const queries = await db.select().from(queryTable).where(ilike(queryTable.topics, `%${search}%`));
    return queries;
}
async function deleteQuery(id) {
    const deletedQuery = await db.delete(queryTable).where(eq(queryTable.id, id)).returning();
    return deletedQuery.at(0).id;
}

const tools = {
    addQuery,
    searchQuery,
    deleteQuery,
    extractLocationFromQuery,
}

while (true) {
    const userInput = readlineSync.question("\nUser: ");
    if (userInput.toLowerCase() === "exit") break;
    console.log("--- Test 1: Fetching Location Details ---");
    const result = await extractLocationFromQuery(userInput);
    console.log(JSON.stringify(result, null, 2));
    console.log("--- Test 2: Fetching Local News for Extracted Location ---");
    const news = await getNewsForCity(result.resolvedPlace, result.district, result.state, result.country);
    console.log("Filtered News:");
    console.log(JSON.stringify(news, null, 2));
}