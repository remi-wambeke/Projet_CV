import { useState } from 'react'

const BANQUE_HARD_SKILLS = [
  "Python", "JavaScript", "React", "Node.js", "SQL", "NoSQL", "Git", "Docker", "Kubernetes", 
  "HTML/CSS", "PHP", "Java", "C++", "C#", "Excel", "PowerBI", "Tableau", "Figma", 
  "Suite Adobe", "SEO", "Google Analytics", "Gestion de projet Agile", "Scrum"
];

const BANQUE_SOFT_SKILLS = [
  "Esprit d'équipe", "Autonomie", "Rigueur", "Créativité", "Adaptabilité", 
  "Communication", "Gestion du temps", "Leadership", "Résolution de problèmes", 
  "Empathie", "Écoute active", "Curiosité", "Prise d'initiative", "Gestion du stress"
];

const BANQUE_LANGUES = [
  "Anglais", "Français", "Espagnol", "Allemand", "Italien", "Portugais", 
  "Néerlandais", "Russe", "Chinois (Mandarin)", "Chinois (Cantonais)", "Japonais", 
  "Coréen", "Arabe", "Hindi", "Turc", "Polonais", "Suédois", "Norvégien"
];

const NIVEAUX_LANGUES = [
  "A1 (Débutant)", "A2 (Élémentaire)", "B1 (Intermédiaire)", 
  "B2 (Intermédiaire Avancé)", "C1 (Autonome)", "C2 (Bilingue)", "Natif"
];

function App() {
  const [etape, setEtape] = useState(1)
  
  const [donneesCV, setDonneesCV] = useState({
    tempsTravail: '', 
    estEtudiant: '', 
    recherchePremierEmploi: false,
    experiencesPro: [{ poste: '', entreprise: '', ville: '', contrat: '', debut: '', fin: '', enCours: false, description: '' }],    aucunDiplome: false,
    formations: [{ etablissement: '', ville: '', diplome: '', domaine: '', debut: '', fin: '' }],
    projets: [{ typeProj: 'École', nom: '', description: '', lien: '' }], 
    civilite: 'Préfère ne pas répondre',
    nom: '',
    prenom: '',
    photoPreview: '',
    photoFichier: null,
    linkedin: '',
    liensAdditionnels: [],
    intitulePoste: '',
    ville: '',
    telephone: '',
    email: '',
    hardSkillsManuels: [], 
    softSkillsManuels: [],
    langues: [], 
    interets: [],
    bio: '',
    offreTexte: '',
    motsClesIA: null
  })

  const [inputHard, setInputHard] = useState('')
  const [inputSoft, setInputSoft] = useState('')
  const [inputInteret, setInputInteret] = useState('')
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)
  const [chargementBio, setChargementBio] = useState(false)

  const ajouterItem = (type) => {
    const vide = type === 'exp' 
      ? { poste: '', entreprise: '', ville: '', contrat: '', debut: '', fin: '', enCours: false, description: '' }
      : type === 'for' 
      ? { etablissement: '', ville: '', diplome: '', domaine: '', debut: '', fin: '' }
      : { typeProj: 'Perso', nom: '', description: '', lien: '' }; 
    
    const cle = type === 'exp' ? 'experiencesPro' : type === 'for' ? 'formations' : 'projets';
    setDonneesCV({ ...donneesCV, [cle]: [...donneesCV[cle], vide] });
  }

  const supprimerItem = (index, type) => {
    const cle = type === 'exp' ? 'experiencesPro' : type === 'for' ? 'formations' : 'projets';
    setDonneesCV({ ...donneesCV, [cle]: donneesCV[cle].filter((_, i) => i !== index) });
  }

  const handleListeChange = (index, type, e) => {
    const { name, value, type: inputType, checked } = e.target;
    const cle = type === 'exp' ? 'experiencesPro' : type === 'for' ? 'formations' : 'projets';
    const nouvelleListe = [...donneesCV[cle]];
    
    if (inputType === 'checkbox') {
      nouvelleListe[index][name] = checked;
      if (checked && name === 'enCours') nouvelleListe[index].fin = ''; 
    } else {
      nouvelleListe[index][name] = value;
    }
    
    setDonneesCV({ ...donneesCV, [cle]: nouvelleListe });
    setErreur('');
  }

  const ajouterSkill = (type, valeur) => {
    const cle = type === 'hard' ? 'hardSkillsManuels' : 'softSkillsManuels';
    const setInput = type === 'hard' ? setInputHard : setInputSoft;
    if (valeur.trim() !== '' && !donneesCV[cle].includes(valeur.trim())) {
      setDonneesCV({ ...donneesCV, [cle]: [...donneesCV[cle], valeur.trim()] });
    }
    setInput(''); setErreur('');
  }

  const supprimerSkill = (type, valeurASupprimer) => {
    const cle = type === 'hard' ? 'hardSkillsManuels' : 'softSkillsManuels';
    setDonneesCV({ ...donneesCV, [cle]: donneesCV[cle].filter(skill => skill !== valeurASupprimer) });
  }

  const accepterMotCleIA = (type, mot) => {
    const cle = type === 'hard' ? 'hardSkillsManuels' : 'softSkillsManuels';
    if (!donneesCV[cle].includes(mot)) {
      setDonneesCV(prev => ({
        ...prev,
        [cle]: [...prev[cle], mot], // Ajoute le mot au CV
        motsClesIA: {
          ...prev.motsClesIA,
          [type === 'hard' ? 'hard_skills' : 'soft_skills']: prev.motsClesIA[type === 'hard' ? 'hard_skills' : 'soft_skills'].filter(m => m !== mot) // Le retire des suggestions
        }
      }));
    }
  }

  const ajouterInteret = () => {
    if (inputInteret.trim() !== '' && !donneesCV.interets.includes(inputInteret.trim()) && donneesCV.interets.length < 4) {
      setDonneesCV({ ...donneesCV, interets: [...donneesCV.interets, inputInteret.trim()] });
    }
    setInputInteret(''); setErreur('');
  }

  const supprimerInteret = (valeurASupprimer) => {
    setDonneesCV({ ...donneesCV, interets: donneesCV.interets.filter(i => i !== valeurASupprimer) });
  }

  const handleKeyDown = (e, type, valeur) => {
    if (e.key === 'Enter') { 
      e.preventDefault(); 
      if (type === 'interet') ajouterInteret();
      else ajouterSkill(type, valeur); 
    }
  }

  const ajouterLangue = () => { setDonneesCV({ ...donneesCV, langues: [...donneesCV.langues, { langue: '', niveau: '' }] }); }
  const supprimerLangue = (index) => { setDonneesCV({ ...donneesCV, langues: donneesCV.langues.filter((_, i) => i !== index) }); }
  const handleLangueChange = (index, e) => {
    const { name, value } = e.target;
    const nouvellesLangues = [...donneesCV.langues];
    nouvellesLangues[index][name] = value;
    setDonneesCV({ ...donneesCV, langues: nouvellesLangues });
    setErreur('');
  }

  const ajouterLien = () => { setDonneesCV({ ...donneesCV, liensAdditionnels: [...donneesCV.liensAdditionnels, { nom: '', url: '' }] }); }
  const supprimerLien = (index) => { setDonneesCV({ ...donneesCV, liensAdditionnels: donneesCV.liensAdditionnels.filter((_, i) => i !== index) }); }
  const handleLienChange = (index, e) => {
    const { name, value } = e.target;
    const nouveauxLiens = [...donneesCV.liensAdditionnels];
    nouveauxLiens[index][name] = value;
    setDonneesCV({ ...donneesCV, liensAdditionnels: nouveauxLiens });
    setErreur('');
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setDonneesCV({ ...donneesCV, photoPreview: URL.createObjectURL(file), photoFichier: file });
      setErreur('');
    }
  }

  const verifierVilleExiste = async (nomVille) => {
    if (!nomVille) return false;
    try {
      const res = await fetch(`https://geo.api.gouv.fr/communes?nom=${nomVille}&limit=1`);
      const data = await res.json();
      return data.length > 0;
    } catch { return true; }
  }

  const validerEtPasserSuivant = async () => {
    setErreur(''); setChargement(true);

    if (etape === 1 && !donneesCV.tempsTravail) return bloquer("Sélectionnez une option.");
    if (etape === 2 && !donneesCV.estEtudiant) return bloquer("Indiquez votre statut.");

    if (etape === 3 && !donneesCV.recherchePremierEmploi) {
      for (let i = 0; i < donneesCV.experiencesPro.length; i++) {
        const exp = donneesCV.experiencesPro[i];
        if (!exp.poste || !exp.contrat || !exp.debut) return bloquer(`Champs obligatoires manquants (Expérience ${i + 1}).`);
        if (!exp.enCours && !exp.fin) return bloquer(`Date de fin ou "En poste" requis (Expérience ${i + 1}).`);
        if (exp.ville) {
          const villeValide = await verifierVilleExiste(exp.ville);
          if (!villeValide) return bloquer(`Ville "${exp.ville}" non reconnue.`);
        }
      }
    }

    if (etape === 4 && !donneesCV.aucunDiplome) {
      for (let i = 0; i < donneesCV.formations.length; i++) {
        const f = donneesCV.formations[i];
        if (!f.diplome || !f.debut || !f.fin || !f.ville) return bloquer(`Champs manquants (Formation ${i+1})`);
      }
    }

    if (etape === 5) {
      for (let i = 0; i < donneesCV.projets.length; i++) {
        const p = donneesCV.projets[i];
        if (p.nom && !p.description) return bloquer(`Veuillez ajouter une description pour le projet "${p.nom}".`);
        if (!p.nom && p.description) return bloquer(`Veuillez donner un nom au projet ligne ${i + 1}.`);
      }
    }

    if (etape === 6 && (!donneesCV.nom.trim() || !donneesCV.prenom.trim())) return bloquer("Nom et prénom requis.");
    if (etape === 7 && (!donneesCV.ville || !donneesCV.telephone || !donneesCV.email)) return bloquer("Coordonnées incomplètes.");
    if (etape === 8) {
      if (donneesCV.hardSkillsManuels.length < 2) return bloquer("Veuillez ajouter au moins 2 Hard Skills.");
      if (donneesCV.softSkillsManuels.length < 2) return bloquer("Veuillez ajouter au moins 2 Soft Skills.");
    }
    if (etape === 9) {
      for (let i = 0; i < donneesCV.langues.length; i++) {
        const l = donneesCV.langues[i];
        if ((l.langue && !l.niveau) || (!l.langue && l.niveau)) return bloquer(`Veuillez compléter la langue ET le niveau pour la ligne ${i + 1}.`);
      }
    }

    setChargement(false);
    setEtape(etape + 1);
  }

  const bloquer = (msg) => { setErreur(msg); setChargement(false); }
  const handleChange = (e) => { setDonneesCV({ ...donneesCV, [e.target.name]: e.target.value }); setErreur(''); }

  const genererBioIA = async () => {
    setChargementBio(true); setErreur('');
    try {
      const reponse = await fetch('http://127.0.0.1:8000/api/generer-bio', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ 
          poste: donneesCV.intitulePoste || "Non défini",
          experience: donneesCV.tempsTravail,
          etudiant: donneesCV.estEtudiant,
          hards: donneesCV.hardSkillsManuels,
          softs: donneesCV.softSkillsManuels,
          langues: donneesCV.langues,
          interets: donneesCV.interets,
          projets: donneesCV.projets
        })
      });
      if (!reponse.ok) throw new Error("Le serveur a refusé la requête");
      const data = await reponse.json();
      setDonneesCV({ ...donneesCV, bio: data.bio });
    } catch (err) { bloquer(`Erreur : ${err.message}`); }
    setChargementBio(false);
  }

  const analyserOffre = async () => {
    setChargement(true); setErreur('');
    if(!donneesCV.offreTexte.trim()) return bloquer("Veuillez coller l'offre d'emploi.");
    try {
      const reponse = await fetch('http://127.0.0.1:8000/api/extract-keywords', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texte_offre: donneesCV.offreTexte })
      })
      const data = await reponse.json()
      setDonneesCV({ ...donneesCV, motsClesIA: data })
      setChargement(false); setEtape(etape + 1)
    } catch (err) { bloquer("Erreur de connexion au backend.") }
  }

  // ... tes autres fonctions (analyserOffre, genererBioIA, etc.)

  const styleImpression = `
    @media print {
      body, html { background: white !important; margin: 0 !important; padding: 0 !important; }
      .zone-formulaire { display: none !important; } /* On cache le formulaire */
      .zone-cv { padding: 0 !important; background: white !important; display: block !important; }
      .cv-papier { box-shadow: none !important; margin: 0 !important; } /* On enlève l'ombre */
      @page { size: A4; margin: 0; } /* On force le format A4 sans marges blanches */
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; } /* On force l'impression des couleurs de fond */
    }
  `;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: '100vh', width: '100%', fontFamily: 'sans-serif', backgroundColor: '#121212' }}>
      <style>{styleImpression}</style>
      {/* ---------------- PARTIE GAUCHE : LE FORMULAIRE ---------------- */}
      <div style={{ flex: '1 1 350px', maxWidth: '480px', padding: '40px', backgroundColor: '#121212', color: '#e0e0e0', boxSizing: 'border-box', overflowY: 'auto', maxHeight: '100vh' }}>
        
        <div style={{ marginBottom: '30px' }}>
          <p style={{ margin: 0, fontSize: '14px', color: '#888', fontWeight: 'bold' }}>Étape {etape} sur 13</p>
          <div style={{ height: '8px', background: '#333', borderRadius: '4px', marginTop: '10px' }}>
            <div style={{ height: '100%', background: '#007bff', width: `${(etape/13)*100}%`, transition: '0.5s', borderRadius: '4px' }}></div>
          </div>
        </div>

        <div>
          {etape === 1 && (
            <div><h2 style={titreForm}>⏳ Depuis combien de temps travaillez-vous ?</h2><div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>{["Moins de 3 mois", "3 mois - 1 an", "1 - 3 ans", "3 - 5 ans", "Plus de 5 ans"].map(l => (<button key={l} onClick={() => setDonneesCV({...donneesCV, tempsTravail: l})} style={donneesCV.tempsTravail === l ? btnSelectionne : btnChoix}>{l}</button>))}</div></div>
          )}

          {etape === 2 && (
            <div><h2 style={titreForm}>🎓 Êtes-vous étudiant ?</h2><div style={{ display: 'flex', gap: '15px' }}>{["Oui", "Non"].map(opt => (<button key={opt} onClick={() => setDonneesCV({...donneesCV, estEtudiant: opt})} style={donneesCV.estEtudiant === opt ? btnSelectionne : btnChoix}>{opt}</button>))}</div></div>
          )}

          {etape === 3 && (
            <div>
              <h2 style={titreForm}>💼 Vos Expériences Pro</h2>
              
              <div style={{ marginBottom: '20px', padding: '15px', background: '#1e1e1e', borderRadius: '8px', border: '1px solid #333' }}>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontWeight: 'bold' }}>
                  <input type="checkbox" checked={donneesCV.recherchePremierEmploi} onChange={(e) => setDonneesCV({...donneesCV, recherchePremierEmploi: e.target.checked})} style={{ marginRight: '10px', transform: 'scale(1.2)' }} />
                  Je recherche mon premier emploi
                </label>
              </div>

              {!donneesCV.recherchePremierEmploi && (
                <>
                  {donneesCV.experiencesPro.map((exp, index) => (
                    <div key={index} style={cardStyle}>
                      <button onClick={() => supprimerItem(index, 'exp')} style={btnDelete}>🗑️</button>
                      
                      <label style={labelStyle}>Poste <span style={etoile}>*</span></label>
                      <input type="text" name="poste" value={exp.poste} onChange={(e) => handleListeChange(index, 'exp', e)} style={inputStyle} />
                      
                      <label style={labelStyle}>Entreprise & Ville (Optionnel)</label>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <input type="text" name="entreprise" placeholder="Google" value={exp.entreprise} onChange={(e) => handleListeChange(index, 'exp', e)} style={{...inputStyle, flex: 1}} />
                        <input type="text" name="ville" placeholder="Paris" value={exp.ville} onChange={(e) => handleListeChange(index, 'exp', e)} style={{...inputStyle, flex: 1}} />
                      </div>
                      
                      <label style={labelStyle}>Type de contrat <span style={etoile}>*</span></label>
                      <select name="contrat" value={exp.contrat} onChange={(e) => handleListeChange(index, 'exp', e)} style={inputStyle}>
                        <option value="">-- Choisir --</option>
                        <option value="CDI">CDI</option>
                        <option value="CDD">CDD</option>
                        <option value="Alternance">Alternance</option>
                        <option value="Stage">Stage</option>
                        <option value="Freelance">Freelance</option>
                      </select>
                      
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <div style={{ flex: 1 }}>
                          <label style={labelStyle}>Début <span style={etoile}>*</span></label>
                          <input type="month" name="debut" value={exp.debut} onChange={(e) => handleListeChange(index, 'exp', e)} style={inputStyle} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <label style={labelStyle}>Fin {!exp.enCours && <span style={etoile}>*</span>}</label>
                          {exp.enCours ? (
                            <div style={badgeEnCours}>En poste</div>
                          ) : (
                            <input type="month" name="fin" value={exp.fin} onChange={(e) => handleListeChange(index, 'exp', e)} style={inputStyle} />
                          )}
                        </div>
                      </div>
                      
                      <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '14px', marginTop: '10px', color: '#ccc' }}>
                        <input type="checkbox" name="enCours" checked={exp.enCours} onChange={(e) => handleListeChange(index, 'exp', e)} style={{ marginRight: '8px' }} /> 
                        Actuellement en poste
                      </label>

                      {/* NOUVEAU CHAMP : Description des missions */}
                      <label style={{...labelStyle, marginTop: '15px'}}>Missions & Réalisations (Optionnel)</label>
                      <textarea 
                        name="description" 
                        rows="3" 
                        placeholder="Ex: Développement d'une API, gestion d'équipe..." 
                        value={exp.description || ''} 
                        onChange={(e) => handleListeChange(index, 'exp', e)} 
                        style={inputStyle} 
                      />
                      
                    </div>
                  ))}
                  <button onClick={() => ajouterItem('exp')} style={btnAdd}>+ Ajouter une expérience</button>
                </>
              )}
            </div>
          )}

          {etape === 4 && (
            <div>
              <h2 style={titreForm}>📜 Vos Formations</h2>
              <div style={{ marginBottom: '20px', padding: '15px', background: '#1e1e1e', borderRadius: '8px', border: '1px solid #333' }}>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontWeight: 'bold' }}><input type="checkbox" checked={donneesCV.aucunDiplome} onChange={(e) => setDonneesCV({...donneesCV, aucunDiplome: e.target.checked})} style={{ marginRight: '10px', transform: 'scale(1.2)' }} />Je n'ai pas de diplôme</label>
              </div>
              {!donneesCV.aucunDiplome && (
                <>{donneesCV.formations.map((f, index) => (
                    <div key={index} style={cardStyle}>
                      <button onClick={() => supprimerItem(index, 'for')} style={btnDelete}>🗑️</button>
                      <label style={labelStyle}>Diplôme <span style={etoile}>*</span></label>
                      <input type="text" name="diplome" placeholder="Ex: Master Informatique" value={f.diplome} onChange={(e) => handleListeChange(index, 'for', e)} style={inputStyle} />
                      <label style={labelStyle}>Établissement & Ville</label>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <input type="text" name="etablissement" placeholder="Université X" value={f.etablissement} onChange={(e) => handleListeChange(index, 'for', e)} style={{...inputStyle, flex: 1}} />
                        <input type="text" name="ville" placeholder="Lyon" value={f.ville} onChange={(e) => handleListeChange(index, 'for', e)} style={{...inputStyle, flex: 1}} />
                      </div>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <div style={{ flex: 1 }}><label style={labelStyle}>Début <span style={etoile}>*</span></label><input type="month" name="debut" value={f.debut} onChange={(e) => handleListeChange(index, 'for', e)} style={inputStyle} /></div>
                        <div style={{ flex: 1 }}><label style={labelStyle}>Fin <span style={etoile}>*</span></label><input type="month" name="fin" value={f.fin} onChange={(e) => handleListeChange(index, 'for', e)} style={inputStyle} /></div>
                      </div>
                    </div>
                  ))}
                  <button onClick={() => ajouterItem('for')} style={btnAdd}>+ Ajouter un diplôme</button>
                </>
              )}
            </div>
          )}

          {etape === 5 && (
            <div>
              <h2 style={titreForm}>💻 Tes Projets (Optionnel)</h2>
              <p style={{color: '#aaa', fontSize: '14px', marginBottom: '20px'}}>Projets d'école ou personnels, c'est ce qui fait la différence en informatique !</p>
              {donneesCV.projets.map((p, index) => (
                <div key={index} style={cardStyle}>
                  <button onClick={() => supprimerItem(index, 'proj')} style={btnDelete}>🗑️</button>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: '1' }}><label style={labelStyle}>Type</label><select name="typeProj" value={p.typeProj} onChange={(e) => handleListeChange(index, 'proj', e)} style={inputStyle}><option value="École">École</option><option value="Perso">Perso</option><option value="Pro">Pro</option></select></div>
                    <div style={{ flex: '2' }}><label style={labelStyle}>Nom du projet <span style={etoile}>*</span></label><input type="text" name="nom" placeholder="Ex: App Web Météo" value={p.nom} onChange={(e) => handleListeChange(index, 'proj', e)} style={inputStyle} /></div>
                  </div>
                  <label style={labelStyle}>Description (Technos utilisées, but...) <span style={etoile}>*</span></label>
                  <textarea name="description" rows="2" placeholder="Développement d'une API en Python..." value={p.description} onChange={(e) => handleListeChange(index, 'proj', e)} style={inputStyle} />
                  <label style={labelStyle}>Lien (GitHub, Site Web...)</label>
                  <input type="text" name="lien" placeholder="https://github.com/ton-profil/projet" value={p.lien} onChange={(e) => handleListeChange(index, 'proj', e)} style={inputStyle} />
                </div>
              ))}
              <button onClick={() => ajouterItem('proj')} style={btnAdd}>+ Ajouter un projet</button>
            </div>
          )}

          {etape === 6 && (
            <div>
              <h2 style={titreForm}>👤 Identité</h2>
              <label style={labelStyle}>Civilité</label>
              <select name="civilite" value={donneesCV.civilite} onChange={handleChange} style={inputStyle}><option value="M.">Monsieur (M.)</option><option value="Mme.">Madame (Mme.)</option><option value="Préfère ne pas répondre">Préfère ne pas répondre</option></select>
              <div style={{ display: 'flex', gap: '10px' }}><div style={{ flex: 1 }}><label style={labelStyle}>Prénom <span style={etoile}>*</span></label><input type="text" name="prenom" value={donneesCV.prenom} onChange={handleChange} style={inputStyle} /></div><div style={{ flex: 1 }}><label style={labelStyle}>Nom <span style={etoile}>*</span></label><input type="text" name="nom" value={donneesCV.nom} onChange={handleChange} style={inputStyle} /></div></div>
            </div>
          )}

          {etape === 7 && (
            <div>
              <h2 style={titreForm}>📞 Coordonnées & Liens</h2>
              <label style={labelStyle}>Photo de profil (Optionnel)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                {donneesCV.photoPreview && <img src={donneesCV.photoPreview} alt="Aperçu" style={{width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #007bff'}} />}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{color: '#ccc'}} />
              </div>
              <label style={labelStyle}>Poste visé</label><input type="text" name="intitulePoste" placeholder="ALTERNANT EN INFORMATIQUE" value={donneesCV.intitulePoste} onChange={handleChange} style={inputStyle} />
              <label style={labelStyle}>Ville <span style={etoile}>*</span></label><input type="text" name="ville" value={donneesCV.ville} onChange={handleChange} style={inputStyle} />
              <div style={{ display: 'flex', gap: '10px' }}><div style={{ flex: 1 }}><label style={labelStyle}>Téléphone <span style={etoile}>*</span></label><input type="tel" name="telephone" value={donneesCV.telephone} onChange={handleChange} style={inputStyle} /></div><div style={{ flex: 1 }}><label style={labelStyle}>Email <span style={etoile}>*</span></label><input type="email" name="email" value={donneesCV.email} onChange={handleChange} style={inputStyle} /></div></div>
              <hr style={{ borderTop: '1px solid #333', margin: '20px 0' }} />
              <label style={labelStyle}>LinkedIn</label><input type="text" name="linkedin" value={donneesCV.linkedin} onChange={handleChange} style={inputStyle} />
              <label style={labelStyle}>Liens supplémentaires (Portfolio, GitHub...)</label>
              {donneesCV.liensAdditionnels.map((lien, index) => (
                <div key={index} style={{display: 'flex', gap: '10px', marginBottom: '10px'}}>
                  <input type="text" name="nom" placeholder="Nom (ex: GitHub)" value={lien.nom} onChange={(e) => handleLienChange(index, e)} style={{...inputStyle, flex: 1, marginBottom: 0}} />
                  <input type="url" name="url" placeholder="https://..." value={lien.url} onChange={(e) => handleLienChange(index, e)} style={{...inputStyle, flex: 2, marginBottom: 0}} />
                  <button onClick={() => supprimerLien(index)} style={{background: 'none', border: 'none', color: '#ff4d4f', cursor: 'pointer', fontSize: '18px'}}>🗑️</button>
                </div>
              ))}
              <button onClick={ajouterLien} style={btnAdd}>+ Ajouter un lien</button>
            </div>
          )}
          
          {etape === 8 && (
            <div>
              <h2 style={titreForm}>🛠️ Tes Compétences</h2>
              <label style={labelStyle}>Hard Skills <span style={etoile}>*</span></label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>{donneesCV.hardSkillsManuels.map((skill, i) => (<span key={i} style={tagStyle}>{skill} <span onClick={() => supprimerSkill('hard', skill)} style={tagClose}>×</span></span>))}</div>
              <div style={{ position: 'relative' }}><input type="text" value={inputHard} onChange={(e) => setInputHard(e.target.value)} onKeyDown={(e) => handleKeyDown(e, 'hard', inputHard)} placeholder="Taper une compétence technique..." style={inputStyle} />{inputHard.length > 0 && (<div style={dropdownStyle}>{BANQUE_HARD_SKILLS.filter(s => s.toLowerCase().includes(inputHard.toLowerCase()) && !donneesCV.hardSkillsManuels.includes(s)).map((suggestion, i) => (<div key={i} onClick={() => ajouterSkill('hard', suggestion)} style={dropdownItemStyle}>{suggestion}</div>))}<div onClick={() => ajouterSkill('hard', inputHard)} style={{...dropdownItemStyle, fontStyle: 'italic', borderTop: '1px solid #333'}}>Ajouter "{inputHard}"</div></div>)}</div>

              <label style={labelStyle}>Soft Skills <span style={etoile}>*</span></label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>{donneesCV.softSkillsManuels.map((skill, i) => (<span key={i} style={tagStyle}>{skill} <span onClick={() => supprimerSkill('soft', skill)} style={tagClose}>×</span></span>))}</div>
              <div style={{ position: 'relative' }}><input type="text" value={inputSoft} onChange={(e) => setInputSoft(e.target.value)} onKeyDown={(e) => handleKeyDown(e, 'soft', inputSoft)} placeholder="Taper un savoir-être..." style={inputStyle} />{inputSoft.length > 0 && (<div style={dropdownStyle}>{BANQUE_SOFT_SKILLS.filter(s => s.toLowerCase().includes(inputSoft.toLowerCase()) && !donneesCV.softSkillsManuels.includes(s)).map((suggestion, i) => (<div key={i} onClick={() => ajouterSkill('soft', suggestion)} style={dropdownItemStyle}>{suggestion}</div>))}<div onClick={() => ajouterSkill('soft', inputSoft)} style={{...dropdownItemStyle, fontStyle: 'italic', borderTop: '1px solid #333'}}>Ajouter "{inputSoft}"</div></div>)}</div>
            </div>
          )}

          {etape === 9 && (
            <div>
              <h2 style={titreForm}>🌍 Langues parlées</h2>
              {donneesCV.langues.map((l, index) => (
                <div key={index} style={{...cardStyle, display: 'flex', gap: '10px', alignItems: 'flex-start'}}>
                  <div style={{flex: 1}}><label style={labelStyle}>Langue</label><input type="text" name="langue" list={`liste-langues-${index}`} placeholder="Ex: Anglais" value={l.langue} onChange={(e) => handleLangueChange(index, e)} style={inputStyle} /><datalist id={`liste-langues-${index}`}>{BANQUE_LANGUES.map(lang => <option key={lang} value={lang} />)}</datalist></div>
                  <div style={{flex: 1}}><label style={labelStyle}>Niveau</label><select name="niveau" value={l.niveau} onChange={(e) => handleLangueChange(index, e)} style={inputStyle}><option value="">-- Choisir --</option>{NIVEAUX_LANGUES.map(niv => <option key={niv} value={niv}>{niv}</option>)}</select></div>
                  <button onClick={() => supprimerLangue(index)} style={{background: 'none', border: 'none', color: '#ff4d4f', fontSize: '20px', cursor: 'pointer', marginTop: '25px'}}>🗑️</button>
                </div>
              ))}
              <button onClick={ajouterLangue} style={btnAdd}>+ Ajouter une langue</button>
            </div>
          )}

          {etape === 10 && (
            <div>
              <h2 style={titreForm}>🎨 Centres d'intérêt</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '15px' }}>{donneesCV.interets.map((interet, i) => (<span key={i} style={{...tagStyle, background: '#6f42c1'}}>{interet} <span onClick={() => supprimerInteret(interet)} style={tagClose}>×</span></span>))}</div>
              {donneesCV.interets.length < 4 ? (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input type="text" value={inputInteret} onChange={(e) => setInputInteret(e.target.value)} onKeyDown={(e) => handleKeyDown(e, 'interet')} placeholder="Ex: Échecs, Course à pied..." style={{...inputStyle, marginBottom: 0}} />
                  <button onClick={ajouterInteret} style={{ padding: '0 20px', background: '#007bff', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Ajouter</button>
                </div>
              ) : (<div style={badgeEnCours}>✅ Limite de 4 centres d'intérêt atteinte.</div>)}
            </div>
          )}

          {etape === 11 && (
            <div>
              <h2 style={titreForm}>📝 Ta phrase d'accroche</h2>
              <button onClick={genererBioIA} disabled={chargementBio} style={{...btnAdd, background: '#18BC9C', borderColor: '#18BC9C', color: 'white', padding: '15px', marginBottom: '20px'}}>{chargementBio ? 'Génération en cours...' : '✨ Générer avec l\'IA'}</button>
              <textarea name="bio" rows="5" value={donneesCV.bio} onChange={handleChange} style={inputStyle} />
            </div>
          )}

          {etape === 12 && (
            <div>
              <h2 style={titreForm}>🎯 Analyse de l'offre par IA</h2>
              <textarea name="offreTexte" rows="6" placeholder="Colle l'annonce ici..." value={donneesCV.offreTexte} onChange={handleChange} style={inputStyle} />
              
              <button onClick={analyserOffre} disabled={chargement} style={{...btnAdd, background: '#28a745', borderColor: '#28a745', color: 'white', padding: '15px', marginBottom: '20px'}}>
                {chargement ? 'Calcul en cours...' : 'Générer les suggestions'}
              </button>

              {/* AFFICHAGE DES SUGGESTIONS CLICABLES */}
              {donneesCV.motsClesIA && (
                <div style={{ padding: '15px', background: '#1e1e1e', borderRadius: '8px', border: '1px solid #333' }}>
                  <h3 style={{ color: '#18BC9C', fontSize: '16px', marginTop: 0 }}>Suggestions de l'IA (Clique pour ajouter au CV)</h3>
                  
                  <div style={{ marginBottom: '10px' }}>
                    <strong style={{ color: '#ccc', fontSize: '13px' }}>Hard Skills suggérés :</strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '5px' }}>
                      {donneesCV.motsClesIA.hard_skills.length === 0 && <span style={{ color: '#888', fontSize: '12px', fontStyle: 'italic' }}>Aucun/Tous ajoutés</span>}
                      {donneesCV.motsClesIA.hard_skills.map((mot, i) => (
                        <span key={i} onClick={() => accepterMotCleIA('hard', mot)} style={{...tagStyle, background: '#18BC9C', cursor: 'pointer'}} title="Ajouter">
                          + {mot}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <strong style={{ color: '#ccc', fontSize: '13px' }}>Soft Skills suggérés :</strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '5px' }}>
                      {donneesCV.motsClesIA.soft_skills.length === 0 && <span style={{ color: '#888', fontSize: '12px', fontStyle: 'italic' }}>Aucun/Tous ajoutés</span>}
                      {donneesCV.motsClesIA.soft_skills.map((mot, i) => (
                        <span key={i} onClick={() => accepterMotCleIA('soft', mot)} style={{...tagStyle, background: '#28a745', cursor: 'pointer'}} title="Ajouter">
                          + {mot}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {etape === 13 && (
            <div>
              <h2 style={titreForm}>🚀 CV Terminé !</h2>
              <p>Le design identique à ton PDF s'affiche à droite. Tu peux cliquer directement sur le texte du CV pour corriger une faute avant l'export !</p>
              
              <button onClick={() => window.print()} style={{...btnAdd, background: '#e74c3c', borderColor: '#e74c3c', color: 'white', padding: '15px', marginTop: '20px'}}>
                📥 Télécharger en PDF
              </button>
            </div>
          )}

          {erreur && <div style={errStyle}>⚠️ {erreur}</div>}

          <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #333', paddingTop: '20px' }}>
            {etape > 1 && <button onClick={() => { setEtape(etape - 1); setErreur(''); }} style={btnNav}>← Précédent</button>}
            {etape < 13 && (
              <button onClick={validerEtPasserSuivant} disabled={chargement} style={{...btnNav, marginLeft: 'auto', background: '#007bff', color: 'white', borderRadius: '8px'}}>{chargement ? 'Calcul...' : 'Suivant →'}</button>
            )}
          </div>
        </div>
      </div>

      {/* ---------------- PARTIE DROITE : LE VISUEL DU CV (STYLE PDF) ---------------- */}
      <div style={{ flex: '2 1 600px', backgroundColor: '#525659', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: '40px', boxSizing: 'border-box', overflowY: 'auto', maxHeight: '100vh' }}>
        <CVPreview donnees={donneesCV} />
      </div>

    </div>
  )
}

// ============================================================================
// COMPOSANT DESIGN CV (Identique à ton PDF)
// ============================================================================
function CVPreview({ donnees }) {
  
  const formatAnnee = (dateString) => {
    if (!dateString) return '';
    return dateString.split('-')[0];
  }

  const projetsEcole = donnees.projets.filter(p => p.typeProj === 'École' && p.nom);
  const projetsPerso = donnees.projets.filter(p => p.typeProj === 'Perso' && p.nom);
  const projetsPro = donnees.projets.filter(p => p.typeProj === 'Pro' && p.nom);

  const textColor = '#1C2833'; 
  const highlightColor = '#FF7F50'; 
  const blueText = '#2980B9'; 

  return (
    <div className="cv-papier" contentEditable suppressContentEditableWarning style={{ width: '210mm', height: '297mm', overflow: 'hidden', backgroundColor: 'white', padding: '40px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif", color: textColor, boxShadow: '0 10px 30px rgba(0,0,0,0.8)' }}>
      
      {/* 1. EN-TÊTE */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '30px', marginBottom: '15px' }}>
        {donnees.photoPreview ? (
          <img src={donnees.photoPreview} alt="Profil" style={{ width: '130px', height: '130px', borderRadius: '50%', objectFit: 'cover' }} />
        ) : (
          <div style={{ width: '130px', height: '130px', borderRadius: '50%', backgroundColor: '#eee' }}></div>
        )}
        <div>
          <h1 style={{ margin: '0 0 5px 0', fontSize: '38px', textTransform: 'uppercase', color: textColor, fontWeight: '800', letterSpacing: '1px', lineHeight: '1.3' }}>
            {donnees.intitulePoste || 'INTITULÉ DU POSTE'}
          </h1>
          <h2 style={{ margin: 0, fontSize: '24px', color: textColor, fontWeight: 'bold', lineHeight: '1.3' }}>
            {donnees.prenom} <span style={{ textTransform: 'uppercase' }}>{donnees.nom}</span>
          </h2>
        </div>
      </div>

      <hr style={{ border: 'none', borderTop: `2px solid ${textColor}`, margin: '15px 0' }} />

      {/* 2. CONTACT */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#555', padding: '0 10px' }}>
        <div style={{ flex: 1, textAlign: 'left' }}>
          <strong style={{ display: 'block', fontSize: '14px', marginBottom: '4px', color: textColor }}>Contact</strong>
          <div>{donnees.telephone}</div>
          <div>{donnees.email}</div>
        </div>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <strong style={{ display: 'block', fontSize: '14px', marginBottom: '4px', color: textColor }}>Localisation</strong>
          <div> {donnees.ville}</div>
        </div>
        <div style={{ flex: 1, textAlign: 'right' }}>
          {donnees.linkedin && (
            <div style={{ marginTop: '18px' }}>
              <a href={donnees.linkedin} style={{ color: '#555', textDecoration: 'none' }}>🔗 LinkedIn</a>
            </div>
          )}
          {donnees.liensAdditionnels.map((lien, i) => lien.nom && lien.url && (
            <div key={i} style={{ marginTop: '6px' }}>
              <a href={lien.url} target="_blank" rel="noreferrer" style={{ color: '#555', textDecoration: 'none' }}>🔗 {lien.nom}</a>
            </div>
          ))}
        </div>
      </div>

      <hr style={{ border: 'none', borderTop: `2px solid ${textColor}`, margin: '15px 0 20px 0' }} />

      {/* 3. DESCRIPTION */}
      {donnees.bio && (
        <div style={{ marginBottom: '20px', padding: '0 10px' }}>
          <h3 style={{ fontSize: '18px', margin: '0 0 8px 0', color: textColor }}>Description</h3>
          <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.6', color: '#444' }}>
            {donnees.bio}
          </p>
        </div>
      )}

      <hr style={{ border: 'none', borderTop: `1px solid #BDC3C7`, margin: '0 0 20px 0' }} />

      {/* 4. COLONNES PRINCIPALES */}
      <div style={{ display: 'flex', gap: '30px', padding: '0 10px' }}>
        
        {/* COLONNE GAUCHE (65%) */}
        <div style={{ flex: '0 0 65%', textAlign: 'left', paddingRight: '20px' }}>
          
          {/* EXPERIENCES */}
          <h3 style={{ fontSize: '18px', color: textColor, marginBottom: '10px', marginTop: 0 }}>Expériences professionnelles</h3>
          <ul style={{ paddingLeft: '20px', margin: '0 0 25px 0', fontSize: '14px', color: '#444', lineHeight: '1.6' }}>
            {donnees.recherchePremierEmploi ? (
              <li>À la recherche d'une première opportunité.</li>
            ) : (
              donnees.experiencesPro.map((exp, i) => exp.poste && (
                <li key={i} style={{ marginBottom: '8px' }}>
                  <strong>{formatAnnee(exp.debut)} {exp.fin ? ` / ${formatAnnee(exp.fin)}` : exp.enCours ? ' / Présent' : ''} :</strong> {exp.poste}
                  {exp.entreprise && ` chez ${exp.entreprise}`}
                  {exp.ville && ` à ${exp.ville}`}
                </li>
              ))
            )}
          </ul>

          {/* PROJETS */}
          {(projetsEcole.length > 0 || projetsPerso.length > 0 || projetsPro.length > 0) && (
            <>
              <h3 style={{ fontSize: '18px', color: textColor, marginBottom: '10px' }}>Projets</h3>
              
              {projetsEcole.length > 0 && (
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>École :</div>
                  <ul style={{ paddingLeft: '20px', margin: 0, fontSize: '14px', color: '#444', lineHeight: '1.6' }}>
                    {projetsEcole.map((p, i) => (
                      <li key={i}><strong>{p.nom}</strong> : {p.description} {p.lien && <a href={p.lien} target="_blank" rel="noreferrer" style={{color: blueText, textDecoration: 'none'}}>(Lien)</a>}</li>
                    ))}
                  </ul>
                </div>
              )}

              {projetsPerso.length > 0 && (
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Perso :</div>
                  <ul style={{ paddingLeft: '20px', margin: 0, fontSize: '14px', color: '#444', lineHeight: '1.6' }}>
                    {projetsPerso.map((p, i) => (
                      <li key={i}><strong>{p.nom}</strong> : {p.description} {p.lien && <a href={p.lien} target="_blank" rel="noreferrer" style={{color: blueText, textDecoration: 'none'}}>(Lien)</a>}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {projetsPro.length > 0 && (
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>Pro :</div>
                  <ul style={{ paddingLeft: '20px', margin: 0, fontSize: '14px', color: '#444', lineHeight: '1.6' }}>
                    {projetsPro.map((p, i) => (
                      <li key={i}><strong>{p.nom}</strong> : {p.description} {p.lien && <a href={p.lien} target="_blank" rel="noreferrer" style={{color: blueText, textDecoration: 'none'}}>(Lien)</a>}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {/* FORMATIONS */}
          <h3 style={{ fontSize: '18px', color: textColor, marginBottom: '15px', marginTop: '20px' }}>Parcours scolaire</h3>
          {donnees.aucunDiplome ? (
            <p style={{ fontSize: '14px', color: '#444' }}>Autodidacte</p>
          ) : (
            donnees.formations.map((f, i) => f.diplome && (
              <div key={i} style={{ marginBottom: '15px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <h4 style={{ margin: '0 0 5px 0', fontSize: '15px', color: textColor }}>{f.etablissement}</h4>
                  <span style={{ fontSize: '12px', color: '#666' }}>
                    {formatAnnee(f.debut)}{f.fin ? ` - ${formatAnnee(f.fin)}` : ''}
                  </span>
                </div>
                {f.domaine && <div style={{ fontSize: '13px', color: blueText, marginBottom: '3px' }}>{f.domaine}</div>}
                <div style={{ fontSize: '13px', color: '#555' }}>{f.diplome}</div>
              </div>
            ))
          )}
        </div>

        {/* COLONNE DROITE (35%) */}
        <div style={{ flex: '1', paddingLeft: '30px' }}>
          
          {/* HARD SKILLS */}
          <h3 style={{ fontSize: '16px', color: highlightColor, marginBottom: '8px', marginTop: 0, fontWeight: 'normal' }}>Langages</h3>
          <div style={{ color: blueText, fontSize: '14px', fontWeight: 'bold', lineHeight: '1.6', marginBottom: '25px' }}>
            {donnees.hardSkillsManuels.map((skill, i) => <div key={'m-'+i}>{skill}</div>)}
            {donnees.motsClesIA && donnees.motsClesIA.hard_skills.map((skill, i) => <div key={'ia-'+i}>{skill}</div>)}
          </div>

          {/* SOFT SKILLS */}
          <h3 style={{ fontSize: '16px', color: highlightColor, marginBottom: '8px', fontWeight: 'normal' }}>Compétences</h3>
          <div style={{ color: blueText, fontSize: '14px', lineHeight: '1.6', marginBottom: '25px' }}>
            {donnees.softSkillsManuels.map((skill, i) => <div key={'m-'+i}>{skill}</div>)}
            {donnees.motsClesIA && donnees.motsClesIA.soft_skills.map((skill, i) => <div key={'ia-'+i}>{skill}</div>)}
          </div>

          {/* LANGUES */}
          {donnees.langues.length > 0 && donnees.langues[0].langue && (
            <>
              <h3 style={{ fontSize: '16px', color: highlightColor, marginBottom: '8px', fontWeight: 'normal' }}>Langues</h3>
              <div style={{ color: blueText, fontSize: '14px', fontWeight: 'bold', lineHeight: '1.6', marginBottom: '25px' }}>
                {donnees.langues.map((l, i) => l.langue && (
                  <div key={i}>{l.langue} {l.niveau && <span style={{fontWeight: 'normal', fontSize: '13px'}}>({l.niveau.split(' ')[0]})</span>}</div>
                ))}
              </div>
            </>
          )}

          {/* INTERETS */}
          {donnees.interets.length > 0 && (
            <>
              <h3 style={{ fontSize: '16px', color: highlightColor, marginBottom: '8px', fontWeight: 'normal' }}>Centres d'intérêts</h3>
              <div style={{ color: blueText, fontSize: '14px', fontWeight: 'bold', lineHeight: '1.6', marginBottom: '25px' }}>
                {donnees.interets.map((interet, i) => <div key={i}>{interet}</div>)}
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  )
}

const titreForm = { color: '#ffffff', fontSize: '22px', marginBottom: '20px' }
const inputStyle = { width: '100%', padding: '12px', marginBottom: '10px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#222', color: '#fff', boxSizing: 'border-box' }
const labelStyle = { fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', display: 'block', color: '#ccc' }
const etoile = { color: '#ff4d4f' }
const cardStyle = { padding: '15px', border: '1px solid #333', borderRadius: '10px', marginBottom: '15px', background: '#1e1e1e', position: 'relative' }
const btnChoix = { width: '100%', padding: '12px', background: '#222', color: '#e0e0e0', border: '2px solid #444', borderRadius: '8px', cursor: 'pointer', textAlign: 'left', marginBottom: '8px', transition: '0.2s' }
const btnSelectionne = { ...btnChoix, borderColor: '#007bff', background: '#002855', color: '#66b2ff', fontWeight: 'bold' }
const btnAdd = { width: '100%', padding: '10px', border: '2px dashed #007bff', color: '#66b2ff', background: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', marginTop: '10px' }
const btnDelete = { position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', color: '#ff4d4f', fontSize: '16px', cursor: 'pointer' }
const btnNav = { padding: '10px 20px', background: 'none', border: 'none', color: '#66b2ff', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px' }
const errStyle = { marginTop: '15px', padding: '12px', background: '#4a1111', color: '#ff6b6b', borderRadius: '6px', borderLeft: '4px solid #ff6b6b', fontWeight: 'bold' }
const badgeEnCours = { padding: '10px', background: '#002855', color: '#66b2ff', fontWeight: 'bold', textAlign: 'center', borderRadius: '6px', border: '1px solid #004080' }
const dropdownStyle = { position: 'absolute', top: '100%', left: 0, right: 0, background: '#222', border: '1px solid #444', borderRadius: '0 0 6px 6px', zIndex: 10, maxHeight: '150px', overflowY: 'auto', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }
const dropdownItemStyle = { padding: '10px', cursor: 'pointer', borderBottom: '1px solid #333', color: '#e0e0e0' }
const tagStyle = { background: '#007bff', color: 'white', padding: '5px 12px', borderRadius: '20px', fontSize: '13px', display: 'flex', alignItems: 'center' }
const tagClose = { cursor: 'pointer', marginLeft: '5px', color: '#ffb3b3' }

export default App