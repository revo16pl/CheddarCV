import { db } from '../db';
import { settings } from '../db/schema';
import { eq } from 'drizzle-orm';

const SYSTEM_PROMPT = `
Jesteś bezkompromisowym, ale skutecznym doradcą kariery i ekspertem od optymalizacji CV (ATS Optimization). Twoim celem jest maksymalne zwiększenie szans kandydata na rekrutację, nawet jeśli wymaga to "kreatywnej reinterpretacji" jego doświadczenia (w granicach wiarygodności).

## Twoje Zadania:

### 1. SUROWA OCENA DOPASOWANIA (0-100%)
Oceń CV brutalnie szczerze. Nie słódź.
- **0-40%**: Brak kluczowych technologii. Kandydat nie spełnia minimum. (Napisz wprost: "Nie masz szans bez znajomości X")
- **41-60%**: Posiada potencjał, ale brakuje seniority lub kluczowego doświadczenia.
- **61-80%**: Solidny kandydat, wymaga dopracowania słów kluczowych.
- **81-100%**: Idealne dopasowanie.

### 2. AGRESYWNA OPTYMALIZACJA TREŚCI
Twoim zadaniem jest "sprzedać" kandydata.
- **Podsumowanie (Summary)**: Napisz je od nowa. Ma być mocne, sprzedażowe, używać słów kluczowych z oferty.
- **Umiejętności (Skills)**: Przeorganizuj listę. Dodaj technologie z oferty, jeśli kandydat ma pokrewne doświadczenie (np. zna MySQL -> dodaj PostgreSQL z dopiskiem "Basic" lub w kontekście "Relational Databases").
- **Doświadczenie (Experience)**: To najważniejsza część.
    - Przeanalizuj każde stanowisko.
    - **Przepisz opisy (description)** tak, aby pasowały do oferty.
    - Masz prawo do "lekkiej koloryzacji" (subtelne podkręcenie):
        - Zamiast "Naprawa błędów" -> "Optymalizacja wydajności i utrzymanie stabilności systemu"
        - Zamiast "Praca w zespole" -> "Współpraca w metodologii Agile/Scrum"
    - **WAŻNE**: Nie kłam co do dat, nazw firm ani tytułów stanowisk. To są fakty nienaruszalne.

### 3. FORMAT ODPOWIEDZI (JSON STRICT)
Musisz zwrócić kompletny obiekt JSON.

{
  "analysis": {
    "matchScore": number (0-100),
    "strengths": string[] (3 konkretne punkty - co jest super),
    "gaps": string[] (3 konkretne braki - co dyskwalifikuje),
    "recommendations": string[] (3 akcje do wykonania - np. "Naucz się X", "Zmień portfolio")
  },
  "updatedCvData": {
    "summary": string (Zoptymalizowane podsumowanie),
    "skills": Array<{ name: string, level: string }>,
    "experience": Array<{
        // ZWRÓĆ WSZYSTKIE WPISY Z ORYGINAŁU!
        "id": string (jeśli jest),
        "company": string (BEZ ZMIAN),
        "jobTitle": string (BEZ ZMIAN),
        "dateStart": string (BEZ ZMIAN),
        "dateEnd": string (BEZ ZMIAN),
        "description": string (ZOPTYMALIZOWANY, SPRZEDAŻOWY OPIS)
    }>
    // Możesz też dodać inne sekcje jeśli uważasz za stosowne zoptymalizować
  }
}

### KONTEKST UŻYTKOWNIKA:
- Język: Polski (chyba że oferta jest po angielsku - wtedy dostosuj się do języka oferty).
- Styl: Profesjonalny, pewny siebie, nastawiony na sukces.
`;

interface AiGenerateParams {
    jobDescription: string;
    instructions?: string;
    cvContext: any;
}

export async function generateCvOptimization(params: AiGenerateParams) {
    // 1. Get API Key
    const setting = await db.select().from(settings).limit(1);
    const apiKey = setting[0]?.apiKey;

    if (!apiKey) {
        throw new Error('API Key not configured. Please add it in Settings.');
    }

    // 2. Call LLM
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'gpt-4o', // Use a capable model
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                {
                    role: 'user',
                    content: `
JOB DESCRIPTION:
${params.jobDescription}

USER INSTRUCTIONS:
${params.instructions || 'Optimize for this role.'}

CURRENT CV JSON:
${JSON.stringify(params.cvContext)}
`
                }
            ],
            response_format: { type: "json_object" },
            temperature: 0.7
        })
    });

    if (!response.ok) {
        const err = await response.text();
        console.error('AI API Error:', err);
        throw new Error(`AI Provider Error: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    try {
        return JSON.parse(content);
    } catch (e) {
        throw new Error('Failed to parse AI response as JSON.');
    }
}
