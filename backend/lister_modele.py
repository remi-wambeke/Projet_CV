import google.generativeai as genai
import os
from dotenv import load_dotenv

# Charger la clé API
load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    print("Erreur : Clé API introuvable dans le fichier .env")
    exit()

genai.configure(api_key=api_key)

print("🔍 Recherche des modèles disponibles pour ta clé API...\n")

try:
    # Demande à Google la liste de tous les modèles
    for m in genai.list_models():
        # On ne garde que les modèles capables de générer du texte
        if 'generateContent' in m.supported_generation_methods:
            print(f"👉 Nom à copier : '{m.name.replace('models/', '')}'")
            print(f"   Description  : {m.description}\n")
except Exception as e:
    print("Erreur de connexion à Google :", e)