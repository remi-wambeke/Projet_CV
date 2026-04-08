from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai
import os
import json
from dotenv import load_dotenv

# Charge la clé secrète depuis le fichier .env
load_dotenv()

app = FastAPI()

# Autorise React à communiquer avec Python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration de Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# On crée un modèle configuré pour forcer une réponse en format JSON (très important pour React)
model = genai.GenerativeModel(
    'gemini-2.5-flash', 
    generation_config={"response_mime_type": "application/json"}
)

# --- 1. ROUTE POUR L'ANALYSE DE L'OFFRE ---
class Offre(BaseModel):
    texte_offre: str

@app.post("/api/extract-keywords")
async def extract_keywords(offre: Offre):
    prompt = f"""
    Analyse cette offre d'emploi et extrais les compétences requises.
    Renvoie UNIQUEMENT un objet JSON valide avec les clés "hard_skills" (liste de strings) et "soft_skills" (liste de strings).
    Ne mets pas de texte avant ou après.
    Offre : {offre.texte_offre}
    """
    try:
        response = model.generate_content(prompt)
        return json.loads(response.text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --- 2. ROUTE POUR LA BIO DU CV ---
class ProfilBio(BaseModel):
    poste: str
    experience: str
    etudiant: str
    hards: list[str]
    softs: list[str]
    langues: list[dict]
    interets: list[str]
    projets: list[dict] # NOUVEAU : On reçoit les projets

@app.post("/api/generer-bio")
async def generer_bio(profil: ProfilBio):
    langues_formattees = ", ".join([f"{l['langue']} ({l['niveau']})" for l in profil.langues if l['langue'] and l['niveau']])
    projets_formattes = ", ".join([f"{p['nom']} ({p['typeProj']})" for p in profil.projets if p['nom']])
    
    prompt = f"""
    Rôle : Tu es un expert en recrutement.
    Tâche : Rédige une phrase d'accroche (bio) professionnelle, percutante et humaine (2 phrases maximum) pour le haut du CV de ce candidat.
    
    Profil du candidat :
    - Poste visé : {profil.poste}
    - Niveau d'expérience : {profil.experience}
    - Statut : {"Étudiant" if profil.etudiant == "Oui" else "Professionnel"}
    - Hard Skills : {', '.join(profil.hards)}
    - Soft Skills : {', '.join(profil.softs)}
    - Langues maîtrisées : {langues_formattees if langues_formattees else "Non précisé"}
    - Centres d'intérêt : {', '.join(profil.interets) if profil.interets else "Non précisé"}
    - Projets réalisés : {projets_formattes if projets_formattes else "Non précisé"}
    
    Contrainte stricte : Tu DOIS répondre UNIQUEMENT avec un objet JSON valide. 
    Le JSON doit contenir exactement 1 clé :
    - "bio" (chaîne de caractères contenant le texte généré)
    """
    
    try:
        response = model.generate_content(prompt)
        texte_propre = response.text.replace("```json", "").replace("```", "").strip()
        return json.loads(texte_propre)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur IA : {str(e)}")