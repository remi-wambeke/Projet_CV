import { useState } from 'react'

function App() {
  const [etape, setEtape] = useState(1)
  
  const [donneesCV, setDonneesCV] = useState({
    tempsTravail: '', 
    estEtudiant: '', 
    recherchePremierEmploi: false,
    experiencesPro: [{ poste: '', entreprise: '', ville: '', contrat: '', debut: '', fin: '', enCours: false }],
    aucunDiplome: false,
    formations: [{ etablissement: '', ville: '', diplome: '', domaine: '', debut: '', fin: '' }],
    civilite: 'Préfère ne pas répondre',
    nom: '',
    prenom: '',
    photoPreview: '',
    photoFichier: null,
    linkedin: '',
    intitulePoste: '',
    ville: '',
    telephone: '',
    email: '',
    offreTexte: '',
    motsClesIA: null
  })

  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  const verifierVilleExiste = async (nomVille) => {
    if (!nomVille) return false;
    try {
      const res = await fetch(`https://geo.api.gouv.fr/communes?nom=${nomVille}&limit=1`);
      const data = await res.json();
      return data.length > 0;
    } catch { return true; }
  }

  const validerEtPasserSuivant = async () => {
    setErreur('');
    setChargement(true);

    if (etape === 1 && !donneesCV.tempsTravail) return bloquer("Sélectionnez une option.");
    if (etape === 2 && !donneesCV.estEtudiant) return bloquer("Indiquez votre statut.");

    if (etape === 3 && !donneesCV.recherchePremierEmploi) {
      for (let i = 0; i < donneesCV.experiencesPro.length; i++) {
        const exp = donneesCV.experiencesPro[i];
        if (!exp.poste || !exp.entreprise || !exp.ville || !exp.contrat || !exp.debut) return bloquer(`Champs obligatoires manquants (Expérience ${i + 1}).`);
        if (!exp.enCours && !exp.fin) return bloquer(`Date de fin ou "En poste" requis (Expérience ${i + 1}).`);
        const villeValide = await verifierVilleExiste(exp.ville);
        if (!villeValide) return bloquer(`Ville "${exp.ville}" non reconnue.`);
      }
    }

    if (etape === 4 && !donneesCV.aucunDiplome) {
      for (let i = 0; i < donneesCV.formations.length; i++) {
        const f = donneesCV.formations[i];
        if (!f.diplome || !f.debut || !f.fin || !f.ville) return bloquer(`Champs manquants (Formation ${i+1})`);
        const villeValide = await verifierVilleExiste(f.ville);
        if (!villeValide) return bloquer(`Ville "${f.ville}" non reconnue.`);
      }
    }

    if (etape === 5 && (!donneesCV.nom.trim() || !donneesCV.prenom.trim())) return bloquer("Nom et prénom requis.");

    if (etape === 6) {
      if (!donneesCV.ville || !donneesCV.telephone || !donneesCV.email) return bloquer("Coordonnées incomplètes.");
      if (donneesCV.linkedin && !/^https:\/\/(www\.)?linkedin\.com\/.*$/i.test(donneesCV.linkedin)) return bloquer("Format LinkedIn invalide.");
    }

    setChargement(false);
    setEtape(etape + 1);
  }

  const bloquer = (msg) => { setErreur(msg); setChargement(false); }

  const ajouterItem = (type) => {
    const vide = type === 'exp' 
      ? { poste: '', entreprise: '', ville: '', contrat: '', debut: '', fin: '', enCours: false }
      : { etablissement: '', ville: '', diplome: '', domaine: '', debut: '', fin: '' };
    const cle = type === 'exp' ? 'experiencesPro' : 'formations';
    setDonneesCV({ ...donneesCV, [cle]: [...donneesCV[cle], vide] });
  }

  const handleListeChange = (index, type, e) => {
    const { name, value, type: inputType, checked } = e.target;
    const cle = type === 'exp' ? 'experiencesPro' : 'formations';
    const nouvelleListe = [...donneesCV[cle]];
    
    if (inputType === 'checkbox') {
      nouvelleListe[index][name] = checked;
      if (checked) nouvelleListe[index].fin = ''; 
    } else nouvelleListe[index][name] = value;
    
    setDonneesCV({ ...donneesCV, [cle]: nouvelleListe });
    setErreur('');
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0]
    if (file) setDonneesCV({ ...donneesCV, photoPreview: URL.createObjectURL(file), photoFichier: file })
  }

  const analyserOffre = async () => {
    setChargement(true);
    setErreur('');
    if(!donneesCV.offreTexte.trim()) return bloquer("Veuillez coller l'offre d'emploi.");
    
    try {
      const reponse = await fetch('http://127.0.0.1:8000/api/extract-keywords', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texte_offre: donneesCV.offreTexte })
      })
      const data = await reponse.json()
      setDonneesCV({ ...donneesCV, motsClesIA: data })
      setChargement(false);
      setEtape(etape + 1)
    } catch (err) { bloquer("Erreur de connexion au backend.") }
  }

  return (
    // CONTENEUR PRINCIPAL : Mode Wrap (autorise le passage à la ligne) et fond noir
    <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: '100vh', width: '100%', fontFamily: 'sans-serif', backgroundColor: '#121212' }}>
      
      {/* ---------------- PARTIE GAUCHE : LE FORMULAIRE (Fond Noir) ---------------- */}
      <div style={{ flex: '1 1 350px', maxWidth: '480px', padding: '40px', backgroundColor: '#121212', color: '#e0e0e0', boxSizing: 'border-box' }}>
        
        <div style={{ marginBottom: '30px' }}>
          <p style={{ margin: 0, fontSize: '14px', color: '#888', fontWeight: 'bold' }}>Étape {etape} sur 8</p>
          <div style={{ height: '8px', background: '#333', borderRadius: '4px', marginTop: '10px' }}>
            <div style={{ height: '100%', background: '#007bff', width: `${(etape/8)*100}%`, transition: '0.5s', borderRadius: '4px' }}></div>
          </div>
        </div>

        <div>
          
          {etape === 1 && (
            <div>
              <h2 style={titreForm}>⏳ Depuis combien de temps travaillez-vous ?</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {["Moins de 3 mois", "3 mois - 1 an", "1 - 3 ans", "3 - 5 ans", "Plus de 5 ans"].map(l => (
                  <button key={l} onClick={() => setDonneesCV({...donneesCV, tempsTravail: l})} style={donneesCV.tempsTravail === l ? btnSelectionne : btnChoix}>{l}</button>
                ))}
              </div>
            </div>
          )}

          {etape === 2 && (
            <div>
              <h2 style={titreForm}>🎓 Êtes-vous étudiant ?</h2>
              <div style={{ display: 'flex', gap: '15px' }}>
                {["Oui", "Non"].map(opt => (
                  <button key={opt} onClick={() => setDonneesCV({...donneesCV, estEtudiant: opt})} style={donneesCV.estEtudiant === opt ? btnSelectionne : btnChoix}>{opt}</button>
                ))}
              </div>
            </div>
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
                      <label style={labelStyle}>Intitulé du poste <span style={etoile}>*</span></label>
                      <input type="text" name="poste" value={exp.poste} onChange={(e) => handleListeChange(index, 'exp', e)} style={inputStyle} />
                      <label style={labelStyle}>Entreprise & Ville <span style={etoile}>*</span></label>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <input type="text" name="entreprise" placeholder="Google" value={exp.entreprise} onChange={(e) => handleListeChange(index, 'exp', e)} style={{...inputStyle, flex: 1}} />
                        <input type="text" name="ville" placeholder="Paris" value={exp.ville} onChange={(e) => handleListeChange(index, 'exp', e)} style={{...inputStyle, flex: 1}} />
                      </div>
                      <label style={labelStyle}>Type de contrat <span style={etoile}>*</span></label>
                      <select name="contrat" value={exp.contrat} onChange={(e) => handleListeChange(index, 'exp', e)} style={inputStyle}>
                        <option value="">-- Choisir --</option><option value="CDI">CDI</option><option value="CDD">CDD</option><option value="Alternance">Alternance</option><option value="Stage">Stage</option><option value="Freelance">Freelance</option>
                      </select>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <div style={{ flex: 1 }}><label style={labelStyle}>Début <span style={etoile}>*</span></label><input type="month" name="debut" value={exp.debut} onChange={(e) => handleListeChange(index, 'exp', e)} style={inputStyle} /></div>
                        <div style={{ flex: 1 }}>
                          <label style={labelStyle}>Fin {!exp.enCours && <span style={etoile}>*</span>}</label>
                          {exp.enCours ? <div style={{ padding: '10px', background: '#002855', color: '#66b2ff', fontWeight: 'bold', textAlign: 'center', borderRadius: '6px', border: '1px solid #004080' }}>En poste</div> : <input type="month" name="fin" value={exp.fin} onChange={(e) => handleListeChange(index, 'exp', e)} style={inputStyle} />}
                        </div>
                      </div>
                      <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '14px', marginTop: '10px', color: '#ccc' }}>
                        <input type="checkbox" name="enCours" checked={exp.enCours} onChange={(e) => handleListeChange(index, 'exp', e)} style={{ marginRight: '8px' }} /> Actuellement en poste
                      </label>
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
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontWeight: 'bold' }}>
                  <input type="checkbox" checked={donneesCV.aucunDiplome} onChange={(e) => setDonneesCV({...donneesCV, aucunDiplome: e.target.checked})} style={{ marginRight: '10px', transform: 'scale(1.2)' }} />
                  Je n'ai pas de diplôme
                </label>
              </div>

              {!donneesCV.aucunDiplome && (
                <>
                  {donneesCV.formations.map((f, index) => (
                    <div key={index} style={cardStyle}>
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
              <h2 style={titreForm}>👤 Identité</h2>
              <label style={labelStyle}>Civilité</label>
              <select name="civilite" value={donneesCV.civilite} onChange={(e) => setDonneesCV({...donneesCV, civilite: e.target.value})} style={inputStyle}>
                <option value="M.">Monsieur (M.)</option><option value="Mme.">Madame (Mme.)</option><option value="Préfère ne pas répondre">Préfère ne pas répondre</option>
              </select>
              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}><label style={labelStyle}>Prénom <span style={etoile}>*</span></label><input type="text" name="prenom" value={donneesCV.prenom} onChange={(e) => setDonneesCV({...donneesCV, prenom: e.target.value})} style={inputStyle} /></div>
                <div style={{ flex: 1 }}><label style={labelStyle}>Nom <span style={etoile}>*</span></label><input type="text" name="nom" value={donneesCV.nom} onChange={(e) => setDonneesCV({...donneesCV, nom: e.target.value})} style={inputStyle} /></div>
              </div>
            </div>
          )}

          {etape === 6 && (
            <div>
              <h2 style={titreForm}>📞 Coordonnées</h2>
              <label style={labelStyle}>Photo de profil (Optionnel)</label>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{marginBottom: '15px', color: '#ccc'}} />
              
              <label style={labelStyle}>Poste visé</label>
              <input type="text" name="intitulePoste" placeholder="Le titre de ton CV" value={donneesCV.intitulePoste} onChange={(e) => setDonneesCV({...donneesCV, intitulePoste: e.target.value})} style={inputStyle} />
              
              <label style={labelStyle}>Ville <span style={etoile}>*</span></label>
              <input type="text" name="ville" value={donneesCV.ville} onChange={(e) => setDonneesCV({...donneesCV, ville: e.target.value})} style={inputStyle} />
              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}><label style={labelStyle}>Téléphone <span style={etoile}>*</span></label><input type="tel" name="telephone" value={donneesCV.telephone} onChange={(e) => setDonneesCV({...donneesCV, telephone: e.target.value})} style={inputStyle} /></div>
                <div style={{ flex: 1 }}><label style={labelStyle}>Email <span style={etoile}>*</span></label><input type="email" name="email" value={donneesCV.email} onChange={(e) => setDonneesCV({...donneesCV, email: e.target.value})} style={inputStyle} /></div>
              </div>
              <label style={labelStyle}>LinkedIn</label>
              <input type="text" name="linkedin" value={donneesCV.linkedin} onChange={(e) => setDonneesCV({...donneesCV, linkedin: e.target.value})} style={inputStyle} />
            </div>
          )}

          {etape === 7 && (
            <div>
              <h2 style={titreForm}>🎯 Analyse de l'offre par IA</h2>
              <textarea name="offreTexte" rows="8" placeholder="Colle l'annonce ici..." value={donneesCV.offreTexte} onChange={(e) => setDonneesCV({...donneesCV, offreTexte: e.target.value})} style={inputStyle} />
              <button onClick={analyserOffre} disabled={chargement} style={{...btnAdd, background: '#28a745', borderColor: '#28a745', color: 'white', padding: '15px'}}>
                {chargement ? 'L\'IA analyse les compétences...' : 'Générer les compétences'}
              </button>
            </div>
          )}

          {etape === 8 && (
            <div>
              <h2 style={titreForm}>🚀 CV Terminé !</h2>
              <p>Ton CV est prêt sur la droite. Voici les mots-clés intégrés automatiquement par l'IA :</p>
              {donneesCV.motsClesIA && (
                <div style={{ padding: '15px', background: '#1e1e1e', border: '1px solid #333', borderRadius: '8px' }}>
                  <strong style={{color: '#66b2ff'}}>Hard Skills:</strong> {donneesCV.motsClesIA.hard_skills.join(', ')} <br/><br/>
                  <strong style={{color: '#66b2ff'}}>Soft Skills:</strong> {donneesCV.motsClesIA.soft_skills.join(', ')}
                </div>
              )}
            </div>
          )}

          {erreur && <div style={errStyle}>⚠️ {erreur}</div>}

          <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #333', paddingTop: '20px' }}>
            {etape > 1 && <button onClick={() => setEtape(etape - 1)} style={btnNav}>← Précédent</button>}
            {etape < 7 && (
              <button onClick={validerEtPasserSuivant} disabled={chargement} style={{...btnNav, marginLeft: 'auto', background: '#007bff', color: 'white', borderRadius: '8px'}}>
                {chargement ? 'Calcul...' : 'Suivant →'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ---------------- PARTIE DROITE : LE VISUEL DU CV (A4) ---------------- */}
      {/* flex: 2 lui donne deux fois plus de place qu'au formulaire. S'il n'y a pas assez de place, il passe en dessous. */}
      <div style={{ flex: '2 1 600px', backgroundColor: '#525659', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: '40px', boxSizing: 'border-box' }}>
        <CVPreview donnees={donneesCV} />
      </div>

    </div>
  )
}

// ============================================================================
// SOUS-COMPOSANT : Le design visuel du CV (Reste blanc et lumineux)
// ============================================================================
function CVPreview({ donnees }) {
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const [year, month] = dateString.split('-');
    return `${month}/${year}`;
  }

  return (
    <div style={{ 
      width: '210mm', 
      minHeight: '297mm', 
      backgroundColor: 'white', 
      boxShadow: '0 10px 30px rgba(0,0,0,0.8)', 
      display: 'flex',
      flexDirection: 'column',
      fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      color: '#333' // Force le texte du CV en sombre (indépendant du dark mode)
    }}>
      
      <div style={{ backgroundColor: '#2C3E50', color: 'white', padding: '40px', display: 'flex', alignItems: 'center', gap: '30px' }}>
        {donnees.photoPreview && (
          <img src={donnees.photoPreview} alt="Profil" style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '3px solid white' }} />
        )}
        <div style={{ flex: 1 }}>
          <h1 style={{ margin: '0 0 10px 0', fontSize: '32px', textTransform: 'uppercase', letterSpacing: '2px' }}>
            {donnees.prenom || 'Ton Prénom'} {donnees.nom || 'Ton Nom'}
          </h1>
          <h2 style={{ margin: 0, fontSize: '20px', color: '#18BC9C', fontWeight: 'normal' }}>
            {donnees.intitulePoste || 'Intitulé de ton poste visé'}
          </h2>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1 }}>
        <div style={{ width: '35%', backgroundColor: '#ECF0F1', padding: '30px', borderRight: '1px solid #ddd' }}>
          <h3 style={cvTitreSection}>CONTACT</h3>
          <ul style={{ listStyle: 'none', padding: 0, fontSize: '14px', lineHeight: '1.8' }}>
            {donnees.ville && <li>📍 {donnees.ville}</li>}
            {donnees.telephone && <li>📞 {donnees.telephone}</li>}
            {donnees.email && <li>✉️ {donnees.email}</li>}
            {donnees.linkedin && <li>🔗 LinkedIn</li>}
          </ul>

          {donnees.motsClesIA && (
            <div style={{ marginTop: '40px' }}>
              <h3 style={cvTitreSection}>COMPÉTENCES CLÉS</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {donnees.motsClesIA.hard_skills.map((skill, i) => (
                  <span key={i} style={cvBadge}>{skill}</span>
                ))}
              </div>
              
              <h3 style={{...cvTitreSection, marginTop: '30px'}}>SAVOIR-ÊTRE</h3>
              <ul style={{ paddingLeft: '20px', fontSize: '14px', color: '#555' }}>
                {donnees.motsClesIA.soft_skills.map((skill, i) => (
                  <li key={i}>{skill}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div style={{ width: '65%', padding: '30px' }}>
          <h3 style={cvTitreSectionDroite}>EXPÉRIENCES PROFESSIONNELLES</h3>
          {donnees.recherchePremierEmploi ? (
             <p style={{ fontStyle: 'italic', color: '#888', fontSize: '14px' }}>À la recherche d'une première opportunité professionnelle motivante.</p>
          ) : (
            donnees.experiencesPro.map((exp, index) => (
              exp.poste && ( 
                <div key={index} style={{ marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <h4 style={{ margin: '0 0 5px 0', fontSize: '16px', color: '#2C3E50' }}>{exp.poste} - {exp.contrat}</h4>
                    <span style={{ fontSize: '12px', color: '#18BC9C', fontWeight: 'bold' }}>
                      {formatDate(exp.debut)} au {exp.enCours ? "Aujourd'hui" : formatDate(exp.fin)}
                    </span>
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#555' }}>{exp.entreprise} {exp.ville && `| ${exp.ville}`}</div>
                </div>
              )
            ))
          )}

          <h3 style={{...cvTitreSectionDroite, marginTop: '40px'}}>FORMATIONS</h3>
          {donnees.aucunDiplome ? (
            <p style={{ fontStyle: 'italic', color: '#888', fontSize: '14px' }}>Autodidacte / Parcours alternatif</p>
          ) : (
            donnees.formations.map((f, index) => (
              f.diplome && (
                <div key={index} style={{ marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <h4 style={{ margin: '0 0 5px 0', fontSize: '16px', color: '#2C3E50' }}>{f.diplome}</h4>
                    <span style={{ fontSize: '12px', color: '#18BC9C', fontWeight: 'bold' }}>
                      {formatDate(f.debut)} - {formatDate(f.fin)}
                    </span>
                  </div>
                  <div style={{ fontSize: '14px', color: '#555' }}>{f.etablissement} {f.ville && `| ${f.ville}`}</div>
                </div>
              )
            ))
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// STYLES MODE SOMBRE (Formulaire)
// ============================================================================
const titreForm = { color: '#ffffff', fontSize: '22px', marginBottom: '20px' }
const inputStyle = { width: '100%', padding: '12px', marginBottom: '10px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#222', color: '#fff', boxSizing: 'border-box' }
const labelStyle = { fontSize: '13px', fontWeight: 'bold', marginBottom: '4px', display: 'block', color: '#ccc' }
const etoile = { color: '#ff4d4f' }
const cardStyle = { padding: '15px', border: '1px solid #333', borderRadius: '10px', marginBottom: '15px', background: '#1e1e1e' }
const btnChoix = { width: '100%', padding: '12px', background: '#222', color: '#e0e0e0', border: '2px solid #444', borderRadius: '8px', cursor: 'pointer', textAlign: 'left', marginBottom: '8px', transition: '0.2s' }
const btnSelectionne = { ...btnChoix, borderColor: '#007bff', background: '#002855', color: '#66b2ff', fontWeight: 'bold' }
const btnAdd = { width: '100%', padding: '10px', border: '2px dashed #007bff', color: '#66b2ff', background: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', marginTop: '10px' }
const btnNav = { padding: '10px 20px', background: 'none', border: 'none', color: '#66b2ff', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px' }
const errStyle = { marginTop: '15px', padding: '12px', background: '#4a1111', color: '#ff6b6b', borderRadius: '6px', borderLeft: '4px solid #ff6b6b', fontWeight: 'bold' }

// ============================================================================
// STYLES SPÉCIFIQUES AU CV (Reste clair)
// ============================================================================
const cvTitreSection = { fontSize: '16px', color: '#2C3E50', borderBottom: '2px solid #18BC9C', paddingBottom: '5px', marginBottom: '15px', letterSpacing: '1px' }
const cvTitreSectionDroite = { ...cvTitreSection, borderBottom: '2px solid #BDC3C7' }
const cvBadge = { background: '#2C3E50', color: 'white', padding: '5px 10px', borderRadius: '15px', fontSize: '12px' }

export default App