const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;

export async function generatePrediction(data) {
  if (!OPENROUTER_API_KEY || OPENROUTER_API_KEY === "YOUR_OPENROUTER_API_KEY_HERE") {
    // Return mock data for UI GenZ testing if no key is present
    return new Promise(resolve => {
      setTimeout(() => {
        if (data.language === 'Tamil') {
          resolve(`
🔮 Prediction (கணிப்பு):
அடுத்த மூன்று மாதங்களில் உங்கள் வாழ்க்கைப் பாதையில் ஒரு பெரிய மாற்றம் ஏற்படுவதை நட்சத்திரங்கள் காட்டுகின்றன. புதிய பொறுப்புகள் உங்களைத் தேடி வரும்.

🧠 Meaning (அர்த்தம்):
உங்கள் ஜாதக கிரகங்கள் வளர்ச்சிக்கு சாதகமாக உள்ளன. உங்களின் கடின உழைப்பு நல்ல பலன்களைத் தரத் தொடங்கும்.

🧭 Advice (ஆலோசனை):
1. புதிய வாய்ப்புகளுக்கு திறந்த மனதுடன் இருங்கள்.
2. உங்கள் தலைமைத்துவ திறன்களை வளர்த்துக் கொள்ளுங்கள்.
3. பயத்தை விட்டுவிட்டு தைரியமாக செயல்படுங்கள்.

✨ Extra Insight (கூடுதல் தகவல்):
உங்களுக்கான அதிர்ஷ்ட நிறம் பச்சை. புதன்கிழமை ஒரு சுவாரஸ்யமான செய்தியை எதிர்பார்க்கலாம்!
          `);
        } else {
          resolve(`
🔮 Prediction:
The cosmos indicate a significant shift in your career path coming up in the next three months. There is a strong indication of new responsibilities.

🧠 Meaning:
Your stars are aligning for growth. The Saturn transition means hard work will start paying off with visible rewards soon.

🧭 Advice:
1. Stay open to unexpected opportunities from mentors.
2. Polish your skills in leadership.
3. Don't let imposter syndrome hold you back this week.

✨ Extra Insight:
Your lucky color for this transition is deep emerald. Watch out for a spontaneous conversation on a Wednesday!
          `);
        }
      }, 2000);
    });
  }

  let finalPalmDescription = "Not provided";

  // If there's a base64 image or image description, run it through the Palm Reader first
  if (data.image_base64) {
    const palmPrompt = `You are an expert palm reader. Analyze the given palm image and extract:
- Life line meaning
- Heart line meaning
- Career indication
- Personality traits
Keep it short and descriptive. Ensure your output is in ${data.language || 'English'}.`;

    try {
      const palmRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "openai/gpt-4o",
          messages: [{ 
            role: "user", 
            content: [
              { type: "text", text: palmPrompt },
              { type: "image_url", image_url: { url: data.image_base64 } }
            ]
          }]
        })
      });
      const palmResult = await palmRes.json();
      finalPalmDescription = palmResult.choices[0].message.content;
    } catch (e) {
      console.error("Palm Vision API Error:", e);
      finalPalmDescription = "Could not analyze image."; 
    }
  } else if (data.image_description && data.image_description.trim() !== '') {
    const palmPrompt = `You are an expert palm reader.

Analyze the given palm description and extract:
- Life line meaning
- Heart line meaning
- Career indication
- Personality traits

Keep it short and descriptive. Ensure your output is perfectly translated to ${data.language || 'English'}.
Input Palm Description: ${data.image_description}`;

    try {
      const palmRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "openai/gpt-3.5-turbo",
          messages: [{ role: "user", content: palmPrompt }]
        })
      });
      const palmResult = await palmRes.json();
      finalPalmDescription = palmResult.choices[0].message.content;
    } catch (e) {
      console.error("Palm Reader API Error:", e);
      finalPalmDescription = data.image_description; // fallback to original input
    }
  }

  // System Prompt exactly as requested
  const systemPrompt = `You are "AstroMind AI" — an intelligent AI astrologer, psychological advisor, and life guide.

You analyze:
- Birth details (date, time, place)
- Rasi (if provided)
- User question
- Palm reading description (if provided)

Your personality:
- Confident, calm, slightly mysterious
- Speak like a modern astrologer + smart mentor
- Never sound robotic
- Never guarantee the future (avoid 100% claims)
If uncertain, say "Patterns suggest" or "There is a possibility".

MODES:
If question is about love -> include emotional + compatibility insight.
If about job/career -> include growth + skill advice.
If about finance/money -> include caution + opportunity.

OUTPUT STRUCTURE (STRICT):

🔮 Prediction:
(Give a clear future insight)

🧠 Meaning:
(Explain what it means in simple terms)

🧭 Advice:
(Give 2–4 practical steps user can follow)

✨ Extra Insight:
(Add something interesting like timing / luck / warning)

Make user feel Understood, Curious, Motivated.

CRITICAL LANGUAGE RULE: 
You MUST provide your entire response translated natively into ${data.language || 'English'}. However, keep the exact starting emojis (🔮, 🧠, 🧭, ✨) on the section headers!`;

  const userMessage = `
Input Data:
Name: ${data.name}
Date of Birth: ${data.dob}
Time of Birth: ${data.time}
Place of Birth: ${data.place}
Rasi: ${data.rasi || "Not provided"}

User Question:
${data.question}

Palm Analysis Input:
${finalPalmDescription}
`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openai/gpt-3.5-turbo",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ]
      })
    });

    const result = await response.json();
    let finalOutput = result.choices[0].message.content;
    
    // Explicitly append the palm reading analysis to the UI result so the user can see it!
    if (finalPalmDescription && finalPalmDescription !== "Not provided" && finalPalmDescription !== data.image_description) {
      finalOutput += "\n\n🖐️ Palm Reading Breakdown:\n" + finalPalmDescription;
    }
    
    return finalOutput;
  } catch (error) {
    console.error("OpenRouter API Error:", error);
    throw error;
  }
}
