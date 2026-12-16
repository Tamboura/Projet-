const ALLOWED_ORIGIN = "https://tamboura.github.io";

export default async function handler(req, res) {

  // Autoriser uniquement ton site
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );
  res.setHeader("Vary", "Origin");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Méthode non autorisée"
    });
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;

  if (!geminiKey || !supabaseUrl || !supabaseKey) {
    return res.status(500).json({
      error: "Configuration serveur incomplète"
    });
  }

  try {

    // 1. Vérification du jeton utilisateur

    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Connexion requise"
      });
    }

    const token = authorization.slice(7);

    const authResponse = await fetch(
      `${supabaseUrl}/auth/v1/user`,
      {
        headers: {
          "apikey": supabaseKey,
          "Authorization": `Bearer ${token}`
        }
      }
    );

    if (!authResponse.ok) {
      return res.status(401).json({
        error: "Session invalide. Reconnecte-toi."
      });
    }

    const user = await authResponse.json();

    if (!user || !user.id) {
      return res.status(401).json({
        error: "Utilisateur non reconnu"
      });
    }

    // 2. Récupération des paramètres

    const {
      type,
      topic,
      platform,
      tone,
      audience,
      mode
    } = req.body || {};

    const formats = {
      post: "une publication pour les réseaux sociaux",
      video: "un script de vidéo courte",
      ad: "une publicité persuasive"
    };

    if (!formats[type]) {
      return res.status(400).json({
        error: "Type de génération invalide"
      });
    }

    if (
      typeof topic !== "string" ||
      !topic.trim() ||
      topic.length > 3000
    ) {
      return res.status(400).json({
        error: "Décris ton sujet (3000 caractères maximum)"
      });
    }

    // 3. Construction du prompt

    const prompt = `
Tu es ContentFlow AI, un expert en marketing digital.

Crée ${formats[type]}.

Sujet : ${topic.trim()}
Plateforme : ${platform || "Facebook"}
Ton : ${tone || "Professionnel"}
Public cible : ${audience || "Grand public"}
Mode : ${mode || "guided"}

Rédige en français.

Le résultat doit être original, professionnel,
attractif et adapté à la plateforme.

Structure clairement le contenu.
Ajoute un appel à l'action pertinent.
`;

    // 4. Appel à Gemini

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": geminiKey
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
      console.error("Erreur Gemini:", data.error?.message);

      return res.status(502).json({
        error: "Le moteur Gemini n'a pas pu générer le contenu."
      });
    }

    // 5. Récupération du résultat

    const content = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!content) {
      return res.status(502).json({
        error: "Aucun contenu généré"
      });
    }

    // 6. Réponse au tableau de bord

    return res.status(200).json({
      success: true,
      content,
      user_id: user.id,
      type
    });

  } catch (error) {

    console.error("Erreur serveur:", error);

    return res.status(500).json({
      error: "Une erreur interne est survenue."
    });

  }
      }
