export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Méthode non autorisée"
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Clé Gemini non configurée"
    });
  }

  try {
    const {
      type,
      mode,
      topic,
      platform,
      tone,
      audience
    } = req.body || {};

    if (!topic) {
      return res.status(400).json({
        error: "Décris ton sujet"
      });
    }

    const formats = {
      post: "une publication pour les réseaux sociaux",
      video: "un script de vidéo courte",
      ad: "une publicité persuasive"
    };

    const prompt = `
Tu es ContentFlow AI, un expert en marketing digital.

Crée ${formats[type] || formats.post}.

Sujet : ${topic}
Plateforme : ${platform || "Facebook"}
Ton : ${tone || "Professionnel"}
Public cible : ${audience || "Grand public"}

Mode : ${mode || "guided"}

Rédige en français.
Fais un contenu original, professionnel,
attractif et adapté à la plateforme.
Ajoute un appel à l'action pertinent.
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 1200
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: data.error?.message || "Erreur Gemini"
      });
    }

    const content =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("")
        .trim();

    if (!content) {
      return res.status(502).json({
        error: "Aucun contenu généré"
      });
    }

    return res.status(200).json({
      content
    });

  } catch (error) {
    return res.status(500).json({
      error: "Erreur interne du serveur"
    });
  }
      }
