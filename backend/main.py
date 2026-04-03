import os
import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai
from google.genai import types

# 1. Charger la clé API depuis le fichier .env
load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("La clé GEMINI_API_KEY est introuvable. Vérifie ton fichier .env")

# 2. Configurer le nouveau client Gemini
client = genai.Client(api_key=GEMINI_API_KEY)

# 3. Initialiser le serveur FastAPI
app = FastAPI(title="Générateur de CV API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # En développement, on autorise tout le monde. En production, on mettra l'URL de ton vrai site.
    allow_credentials=True,
    allow_methods=["*"], # Autorise toutes les méthodes (GET, POST, etc.)
    allow_headers=["*"], # Autorise tous les headers
)

# 4. Définir le format de ce que le Frontend va nous envoyer
class OffreEmploi(BaseModel):
    texte_offre: str

# 5. Créer la route principale de l'API
@app.post("/api/extract-keywords")
async def extraire_mots_cles(offre: OffreEmploi):
    prompt = f"""
    Rôle : Tu es un expert en recrutement RH. Ton but est d'analyser des offres d'emploi pour aider un candidat à adapter son CV.
    
    Tâche : Lis l'offre d'emploi fournie ci-dessous et extrais les informations clés. 
    
    Contrainte stricte : Tu DOIS répondre UNIQUEMENT avec un objet JSON valide, sans aucun texte avant ou après. N'utilise pas de formatage Markdown (` ```json `). 
    Le JSON doit contenir exactement ces 4 clés (et des listes vides si tu ne trouves rien) :
    - "titre_poste" (chaîne de caractères, le titre principal du poste)
    - "hard_skills" (liste de chaînes, les compétences techniques requises)
    - "soft_skills" (liste de chaînes, les qualités humaines requises)
    - "outils" (liste de chaînes, les logiciels, frameworks ou outils mentionnés)

    Offre à analyser :
    {offre.texte_offre}
    """

    try:
        # Appel à la nouvelle API Gemini avec le format JSON forcé
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
            )
        )
        
        # On transforme la réponse texte en dictionnaire Python
        resultat_json = json.loads(response.text)
        return resultat_json

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'analyse : {str(e)}")

@app.get("/")
def read_root():
    return {"message": "Le serveur du générateur de CV est en ligne !"}