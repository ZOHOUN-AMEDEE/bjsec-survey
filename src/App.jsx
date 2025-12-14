import React, { useState, useEffect } from 'react';
import { Send, ArrowRight, ArrowLeft, Building2, User, BarChart3, MessageSquare, X, Menu, FileText, RefreshCw } from 'lucide-react';

const HeviossoSurvey = () => {
  const [view, setView] = useState('form'); // 'form', 'summary', 'dashboard'
  const [currentSurvey, setCurrentSurvey] = useState('dsi');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [companyInfo, setCompanyInfo] = useState({
    name: '',
    address: '',
    phone: '',
    email: ''
  });
  const [formData, setFormData] = useState({});
  const [comments, setComments] = useState({});
  const [currentSection, setCurrentSection] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiSummary, setAiSummary] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [activeComment, setActiveComment] = useState(null);
  
  // États pour le dashboard
  const [dashboardData, setDashboardData] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [rowToDelete, setRowToDelete] = useState(null);

  const agents = ['Bellevie AGBALE', 'Ange HOUNGBETODE', 'Ange-Marie ZOHOUN'];

  // Configuration des questionnaires
  const surveys = {
    dsi: {
      title: "Questionnaire DSI / Responsables IT",
      intro: "Étude pour mieux comprendre vos besoins et défis en matière de protection réseau. Durée : 8-10 minutes.",
      sections: [
        {
          name: "Profil de l'entreprise",
          questions: [
            { id: 'q1', label: "Secteur d'activité de votre entreprise", type: 'radio', options: ['Commerce / Retail', 'Services (Conseil, Comptabilité)', 'Industrie / Manufacturing', 'Santé', 'Éducation', 'Technologie / IT', 'Finance / Assurance'], hasOther: true },
            { id: 'q2', label: "Taille de votre entreprise", type: 'radio', options: ['5-10 employés', '11-50 employés', '51-100 employés', '101-250 employés', 'Plus de 250 employés'] },
            { id: 'q3', label: "Appareils connectés au réseau local", type: 'radio', options: ['Moins de 20', '20-50', '51-100', '101-200', 'Plus de 200'] },
            { id: 'q4', label: "Votre rôle dans l'entreprise", type: 'radio', options: ['DSI / Directeur IT', 'Responsable IT / Administrateur réseau', 'Technicien IT', 'Dirigeant / Gérant (sans équipe IT dédiée)'], hasOther: true }
          ]
        },
        {
          name: "Infrastructure et maturité technique",
          questions: [
            { id: 'q5', label: "Infrastructure réseau actuelle", type: 'checkbox', options: ['Routeur principal (Box opérateur ou routeur pro)', 'Switch(s) manageable(s)', 'Switch(s) non manageable(s)', 'Pare-feu matériel dédié', 'Points d\'accès WiFi pro', 'Serveur(s) sur site', 'Cloud uniquement', 'Je ne sais pas'] },
            { id: 'q6', label: "Vos switchs sont-ils manageables ?", type: 'radio', options: ['Oui, tous', 'Oui, certains seulement', 'Non, switchs basiques', 'Je ne sais pas'] },
            { id: 'q7', label: "Équipe IT interne", type: 'radio', options: ['Oui, équipe dédiée (2+ personnes)', 'Oui, 1 personne à temps plein', 'Oui, 1 personne à temps partiel', 'Non, prestataire externe uniquement', 'Non, personne'] }
          ]
        },
        {
          name: "Problèmes et incidents de sécurité",
          questions: [
            { id: 'q8', label: "Cyberattaque ou incident de sécurité déjà subi", type: 'checkbox', options: ['Infection malware/virus', 'Ransomware', 'Phishing réussi', 'Attaque DDoS', 'Intrusion réseau', 'Fuite de données', 'Non, jamais', 'Je ne sais pas'] },
            { id: 'q9', label: "Comment avez-vous détecté l'attaque ?", type: 'radio', options: ['Alerte solution de sécurité', 'Signalement employé', 'Détection manuelle (logs)', 'Notification client/partenaire', 'Trop tard (après impact)', 'Non applicable'] },
            { id: 'q10', label: "Fréquence d'inquiétude sur la sécurité réseau", type: 'radio', options: ['Quotidiennement', 'Hebdomadairement', 'Mensuellement', 'Rarement', 'Jamais'] }
          ]
        },
        {
          name: "Solutions actuelles",
          questions: [
            { id: 'q11', label: "Solutions de sécurité réseau utilisées", type: 'checkbox', options: ['Antivirus/EDR postes', 'Pare-feu matériel dédié', 'Pare-feu routeur basique', 'IDS/IPS', 'Solution monitoring', 'VPN accès distant', 'Filtrage DNS', 'Aucune'], hasOther: true },
            { id: 'q12', label: "Satisfaction solutions actuelles", type: 'radio', options: ['Très satisfait', 'Plutôt satisfait', 'Neutre', 'Plutôt insatisfait', 'Très insatisfait', 'Pas de solution'] },
            { id: 'q13', label: "Raisons d'insatisfaction", type: 'checkbox', options: ['Trop complexe', 'Trop cher', 'Fausses alertes', 'Pas assez efficace', 'Manque compétences', 'Ralentit réseau', 'Manque visibilité'], hasOther: true }
          ]
        },
        {
          name: "Besoins et attentes",
          questions: [
            { id: 'q14', label: "Temps hebdomadaire consacré à la sécurité", type: 'radio', options: ['Moins de 30 min', '30 min - 1h', '1-3h', '3-5h', 'Plus de 5h'] },
            { id: 'q15', label: "Type de solution préférée", type: 'radio', options: ['Blocage automatique des menaces', 'Alertes pour décision manuelle', 'Mix : auto pour menaces évidentes, alerte pour ambiguës'] },
            { id: 'q16', label: "Type de déploiement préféré", type: 'radio', options: ['Boîtier physique (plug & play)', 'Solution 100% cloud', 'Hybride (boîtier + cloud)', 'Logiciel sur serveur'] }
          ]
        },
        {
          name: "Budget et adoption",
          questions: [
            { id: 'q17', label: "Budget annuel cybersécurité réseau", type: 'radio', options: ['Moins de 330K FCFA', '330K - 985K FCFA', '985K - 2M FCFA', '2M - 3,3M FCFA', '3,3M - 6,6M FCFA', 'Plus de 6,6M FCFA', 'Pas de budget'] },
            { id: 'q18', label: "Prêt à tester solution IDS/IPS basée IA ?", type: 'radio', options: ['Oui, très intéressé', 'Oui, si prix raisonnable', 'Peut-être, en savoir plus', 'Non, satisfait actuel', 'Non, pas convaincu IA'] },
            { id: 'q19', label: "Principaux freins à l'adoption", type: 'checkbox', maxSelect: 2, options: ['Le coût', 'Complexité installation', 'Peur perturbation réseau', 'Manque de temps', 'Manque confiance', 'Compatibilité'], hasOther: true }
          ]
        },
        {
          name: "Question finale",
          questions: [
            { id: 'q20', label: "Fonctionnalité la plus importante pour votre solution IDS/IPS idéale", type: 'textarea' },
            { id: 'email_opt', label: "Email pour recevoir les résultats (optionnel)", type: 'text', optional: true }
          ]
        }
      ]
    },
    prestataire: {
      title: "Questionnaire Prestataires IT",
      intro: "Votre expérience terrain est précieuse pour développer une solution adaptée. Durée : 7-9 minutes.",
      sections: [
        {
          name: "Votre profil",
          questions: [
            { id: 'q1', label: "Activité principale", type: 'radio', options: ['Consultant IT / Cybersécurité', 'Entreprise services IT (SSII, MSP)', 'Installateur réseau / intégrateur', 'Administrateur systèmes freelance', 'Technicien support IT'], hasOther: true },
            { id: 'q2', label: "Années d'expérience auprès de PME", type: 'radio', options: ['Moins d\'1 an', '1-3 ans', '3-5 ans', '5-10 ans', 'Plus de 10 ans'] },
            { id: 'q3', label: "Nombre de PME accompagnées", type: 'radio', options: ['1-5 PME', '6-10 PME', '11-20 PME', '21-50 PME', 'Plus de 50 PME'] },
            { id: 'q4', label: "Secteurs clients principaux", type: 'checkbox', options: ['Commerce / Retail', 'Services', 'Industrie', 'Santé', 'Éducation', 'Technologie'], hasOther: true }
          ]
        },
        {
          name: "Constats terrain",
          questions: [
            { id: 'q5', label: "% clients PME ayant subi cyberattaque", type: 'radio', options: ['Moins de 10%', '10-25%', '25-50%', '50-75%', 'Plus de 75%'] },
            { id: 'q6', label: "Principal problème sécurité observé", type: 'radio', options: ['Absence protection réseau', 'Solutions obsolètes/mal configurées', 'Manque sensibilisation employés', 'Budget insuffisant', 'Manque compétences IT', 'Complexité solutions marché'], hasOther: true }
          ]
        },
        {
          name: "Solutions déployées",
          questions: [
            { id: 'q7', label: "Solutions recommandées le plus souvent", type: 'checkbox', options: ['Pare-feu matériel (Fortinet, Cisco)', 'Pare-feu logiciel (pfSense)', 'IDS/IPS open-source (Snort)', 'IDS/IPS commercial', 'UTM', 'Antivirus réseau / EDR', 'Solutions cloud', 'Aucune (trop complexe)'], hasOther: true },
            { id: 'q8', label: "Principale difficulté déploiement IDS/IPS", type: 'radio', options: ['Coût élevé', 'Config complexe', 'Manque compétences client', 'Fausses alertes', 'Impact performances', 'Infrastructure incompatible', 'Résistance changement'], hasOther: true },
            { id: 'q9', label: "Temps déploiement solution IDS/IPS", type: 'radio', options: ['Moins d\'1 jour', '1-2 jours', '3-5 jours', '1-2 semaines', 'Plus de 2 semaines'] }
          ]
        },
        {
          name: "Retours clients",
          questions: [
            { id: 'q10', label: "Réaction clients face aux alertes", type: 'radio', options: ['Réagissent rapidement', 'Réagissent avec retard', 'Ignorent la plupart', 'Ne comprennent pas', 'Désactivent alertes'] },
            { id: 'q11', label: "Plus gros frein investissement cybersécurité", type: 'radio', options: ['"Trop cher"', '"Trop petit pour être ciblé"', '"Trop compliqué"', '"Pas le temps"', '"Ne comprend pas utilité"'], hasOther: true },
            { id: 'q12', label: "Budget clients prêts à payer (annuel)", type: 'radio', options: ['Moins de 330K FCFA', '330K - 660K FCFA', '660K - 1,3M FCFA', '1,3M - 3,3M FCFA', 'Plus de 3,3M FCFA', 'Rien'] }
          ]
        },
        {
          name: "Besoins et attentes",
          questions: [
            { id: 'q13', label: "Une chose à améliorer dans IDS/IPS actuels", type: 'radio', options: ['Simplifier installation', 'Réduire fausses alertes', 'Dashboard non-technicien', 'Réduire coût', 'Améliorer détection', 'Réduire impact performances'], hasOther: true },
            { id: 'q14', label: "Solution IA apprenant comportement réseau", type: 'radio', options: ['Très pertinente', 'Intéressante mais sceptique', 'Inutile', 'Inquiétante (boîte noire)', 'Pas assez connaissances IA'] },
            { id: 'q15', label: "Prêt à recommander solution plug&play auto-apprenante", type: 'radio', options: ['Oui, définitivement', 'Oui, si tests concluants', 'Peut-être, besoin infos', 'Non, préfère solutions éprouvées', 'Non, clients ne paieront pas'] }
          ]
        },
        {
          name: "Infrastructure typique",
          questions: [
            { id: 'q16', label: "Infrastructure réseau la plus fréquente", type: 'radio', options: ['Routeur opérateur + switchs non manageables', 'Routeur opérateur + switchs manageables', 'Routeur pro + pare-feu + switchs', 'Infrastructure complète', 'Très variable'] },
            { id: 'q17', label: "% clients avec switchs manageables", type: 'radio', options: ['Moins de 25%', '25-50%', '50-75%', 'Plus de 75%', 'Je ne sais pas'] }
          ]
        },
        {
          name: "Question finale",
          questions: [
            { id: 'q18', label: "Conseil pour startup développant IDS/IPS PME", type: 'textarea' },
            { id: 'email_opt', label: "Email pour tests bêta (optionnel)", type: 'text', optional: true }
          ]
        }
      ]
    },
    pme: {
      title: "Questionnaire PME sans DSI",
      intro: "Beaucoup de PME n'ont pas de responsable IT dédié. Nous aimerions comprendre comment vous fonctionnez. Durée : 6-8 minutes.",
      sections: [
        {
          name: "Profil de votre entreprise",
          questions: [
            { id: 'q1', label: "Votre rôle dans l'entreprise", type: 'radio', options: ['Gérant / Dirigeant / CEO', 'Responsable administratif', 'Employé polyvalent (gère aussi IT)', 'Autre'], hasOther: true },
            { id: 'q2', label: "Secteur d'activité", type: 'radio', options: ['Commerce / Retail', 'Services (Conseil, Comptabilité)', 'Artisanat', 'Industrie', 'Santé (Cabinet, pharmacie)', 'Restauration / Hôtellerie'], hasOther: true },
            { id: 'q3', label: "Nombre d'employés", type: 'radio', options: ['1-5 employés', '6-10 employés', '11-20 employés', '21-50 employés', 'Plus de 50 employés'] },
            { id: 'q4', label: "Appareils connectés utilisés", type: 'radio', options: ['1-5 appareils', '6-10 appareils', '11-20 appareils', '21-50 appareils', 'Plus de 50 appareils'] }
          ]
        },
        {
          name: "Organisation informatique",
          questions: [
            { id: 'q5', label: "Qui s'occupe de l'informatique", type: 'radio', options: ['Moi-même (dirigeant)', 'Un employé "débrouillard"', 'Prestataire externe (à la demande)', 'Prestataire externe (contrat maintenance)', 'Ami/neveu qui s\'y connaît', 'Personne, on se débrouille'], hasOther: true },
            { id: 'q6', label: "Fréquence appel aide externe IT", type: 'radio', options: ['Jamais (tout en interne)', 'Uniquement panne grave', '1-2 fois/an', 'Tous les 2-3 mois', 'Mensuellement ou plus', 'Contrat maintenance régulier'] },
            { id: 'q7', label: "Budget annuel IT et maintenance", type: 'radio', options: ['Moins de 330K FCFA', '330K - 985K FCFA', '985K - 2M FCFA', '2M - 3,3M FCFA', 'Plus de 3,3M FCFA', 'Je ne sais pas / Variable'] },
            { id: 'q8', label: "En cas de problème IT, vous faites", type: 'radio', options: ['Cherche Google / YouTube', 'Appelle prestataire IT', 'Demande employé compétent', 'Appelle ami/connaissance', 'Redémarre et espère', 'Autre'], hasOther: true }
          ]
        },
        {
          name: "Conscience cybersécurité",
          questions: [
            { id: 'q9', label: "Fréquence de réflexion sur sécurité IT", type: 'radio', options: ['Tous les jours', 'Toutes les semaines', 'Une fois par mois', 'Quand j\'entends parler d\'attaques', 'Jamais vraiment'] },
            { id: 'q10', label: "Termes que vous connaissez", type: 'checkbox', options: ['Ransomware', 'Phishing', 'Pare-feu (Firewall)', 'Antivirus', 'VPN', 'IDS/IPS', 'RGPD', 'Aucun de ces termes'] },
            { id: 'q11', label: "Problème de sécurité IT déjà subi", type: 'checkbox', options: ['Virus/malware sur PC', 'Arnaque email (phishing)', 'Site web piraté', 'Ransomware (rançon)', 'Perte de données', 'Oui mais ne sait pas quoi', 'Non, jamais'] },
            { id: 'q12', label: "Comment avez-vous résolu le problème", type: 'radio', options: ['Fait appel pro', 'Débrouillé seul', 'Employé a trouvé', 'Réinstallé/remplacé', 'Résolu tout seul', 'Non applicable'] }
          ]
        },
        {
          name: "Mesures de sécurité actuelles",
          questions: [
            { id: 'q13', label: "Protections actuellement en place", type: 'checkbox', options: ['Antivirus sur PC', 'Mots de passe sessions', 'Sauvegarde régulière', 'Box Internet (protection base)', 'Pare-feu/équipement spécifique', 'Rien de spécial', 'Je ne sais pas'] },
            { id: 'q14', label: "Sauvegardes données importantes", type: 'radio', options: ['Oui, auto tous les jours', 'Oui, manuellement parfois', 'Oui, très rarement', 'Non, jamais', 'Je ne sais pas'] },
            { id: 'q15', label: "Formation employés cybersécurité", type: 'radio', options: ['Oui, formation pro', 'Oui, session interne', 'Non, mais devrait', 'Non, pas temps/budget', 'Non, pas nécessaire'] }
          ]
        },
        {
          name: "Besoins et difficultés",
          questions: [
            { id: 'q16', label: "Plus grande difficulté sécurité IT", type: 'radio', options: ['Ne sais pas par où commencer', 'Trop cher', 'Trop technique/compliqué', 'Pas le temps', 'Ne comprends pas risques', 'Ne sais pas qui faire confiance'], hasOther: true },
            { id: 'q17', label: "Plus important dans solution simple", type: 'radio', options: ['Facile installer (sans technicien)', 'Abordable (petit budget)', 'Aucune maintenance', 'Alertes claires', 'Pro peut intervenir à distance'], hasOther: true },
            { id: 'q18', label: "Budget mensuel acceptable pour protection", type: 'radio', options: ['Moins de 33K FCFA/mois', '33K - 66K FCFA/mois', '66K - 100K FCFA/mois', '100K - 130K FCFA/mois', 'Plus de 130K FCFA/mois', 'Rien (cherche gratuit)', 'Je ne sais pas'] },
            { id: 'q19', label: "Ce qui empêche meilleure protection", type: 'checkbox', options: ['Budget', 'Manque connaissances', 'Manque temps', 'Ne sais pas vers qui me tourner', 'Pense être trop petit', 'Complexité solutions'], hasOther: true }
          ]
        },
        {
          name: "Vision et attentes",
          questions: [
            { id: 'q20', label: "Priorité d'un assistant cybersécurité", type: 'radio', options: ['Protéger automatiquement', 'Expliquer simplement risques', 'Surveiller et alerter', 'Gérer mises à jour/maintenance', 'Former employés'], hasOther: true },
            { id: 'q21', label: "Type de solution préférée", type: 'radio', options: ['Boîtier à brancher (automatique)', 'Service en ligne (suivi téléphone)', 'Pro vient installer et gère à distance', 'Application simple à installer'] },
            { id: 'q22', label: "Intérêt solution auto-install 10min + IA + < 66K/mois", type: 'radio', options: ['Oui, très intéressé', 'Oui, si essai avant', 'Peut-être, en savoir plus', 'Non, préfère continuer actuel', 'Non, pas confiance auto'] }
          ]
        },
        {
          name: "Question finale",
          questions: [
            { id: 'q23', label: "Ce qui vous stresse le plus concernant l'IT", type: 'textarea' },
            { id: 'email_opt', label: "Email pour rester informé (optionnel)", type: 'text', optional: true }
          ]
        }
      ]
    }
  };

  const currentSurveyData = surveys[currentSurvey];
  const totalSections = currentSurveyData.sections.length + 1; // +1 pour section entreprise
  const progressPercent = ((currentSection + 1) / totalSections) * 100;

  // Fonction pour charger les données du Google Sheet
  const fetchSheetData = async () => {
    setLoadingData(true);
    try {
      // REMPLACER PAR VOTRE URL D'APPS SCRIPT QUI LIT LES DONNÉES
      const SCRIPT_URL ='https://script.google.com/macros/s/AKfycbxuW4Qt_vCaSds3WKkCT8mck3oTcj9X648hhp7YBSlnHjdaiPpCh8bdjECI3xKiIAnucg/exec';
      
      const response = await fetch(`${SCRIPT_URL}?action=getData`);
      const data = await response.json();
      
      if (data.success) {
        setDashboardData(data.data);
      } else {
        console.error('Erreur de chargement:', data.error);
        alert('Erreur lors du chargement des données');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Impossible de charger les données depuis Google Sheets');
    } finally {
      setLoadingData(false);
    }
  };

  // Fonction pour supprimer une ligne
  const confirmDeleteRow = async (rowIndex) => {
    try {
      // REMPLACER PAR VOTRE URL D'APPS SCRIPT QUI SUPPRIME LES DONNÉES
      const SCRIPT_URL ='https://script.google.com/macros/s/AKfycbxuW4Qt_vCaSds3WKkCT8mck3oTcj9X648hhp7YBSlnHjdaiPpCh8bdjECI3xKiIAnucg/exec';
      const rowToDelete = dashboardData[rowIndex];
      
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'deleteRow',
          rowIndex: rowIndex,
          rowData: rowToDelete
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Mettre à jour l'affichage localement
        const newData = [...dashboardData];
        newData.splice(rowIndex, 1);
        setDashboardData(newData);
        setRowToDelete(null);
        alert('✅ Ligne supprimée avec succès');
      } else {
        alert('❌ Erreur lors de la suppression: ' + (result.error || 'Erreur inconnue'));
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Impossible de supprimer la ligne');
    }
  };

  // Charger les données quand on entre dans le dashboard
  useEffect(() => {
    if (view === 'dashboard') {
      fetchSheetData();
    }
  }, [view]);

  const handleInputChange = (questionId, value, isCheckbox = false) => {
    if (isCheckbox) {
      const current = formData[questionId] || [];
      const updated = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      setFormData({ ...formData, [questionId]: updated });
    } else {
      setFormData({ ...formData, [questionId]: value });
    }
  };

  const handleCommentChange = (questionId, comment) => {
    setComments({ ...comments, [questionId]: comment });
  };

  const generateAISummary = async (data) => {
    // REMPLACER PAR VOTRE CLÉ API GROQ
    const GROQ_API_KEY = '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';
    
    const prompt = `Tu es un analyste cybersécurité spécialisé PME en Afrique de l'Ouest.
Résume cette enquête en 3 sections courtes et actionnables :

1. PROFIL ENTREPRISE (2-3 lignes)
2. ÉTAT DE SÉCURITÉ (3-4 lignes - points forts et faiblesses)
3. RECOMMANDATIONS (3-4 points clés concrets)

Données enquête :
Type: ${currentSurvey === 'dsi' ? 'DSI/IT' : currentSurvey === 'prestataire' ? 'Prestataire IT' : 'PME sans DSI'}
Entreprise: ${companyInfo.name}
Secteur: ${data.q1 || data.q2}
Agent: ${selectedAgent}
Réponses: ${JSON.stringify(data)}

Format: court, professionnel, français, focus actions concrètes.`;

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
          max_tokens: 500
        })
      });

      const result = await response.json();
      return result.choices[0].message.content;
    } catch (error) {
      console.error('Erreur Groq:', error);
      return '⚠️ Résumé IA temporairement indisponible. Les données ont été sauvegardées.';
    }
  };

  const handleSubmit = async () => {
    if (!selectedAgent) {
      alert("Veuillez sélectionner un agent");
      return;
    }
    if (!companyInfo.name || !companyInfo.phone) {
      alert("Nom et téléphone de l'entreprise obligatoires");
      return;
    }

    setIsSubmitting(true);

    const submissionData = {
      timestamp: new Date().toISOString(),
      agent: selectedAgent,
      surveyType: currentSurvey === 'dsi' ? 'DSI/IT' : currentSurvey === 'prestataire' ? 'Prestataire IT' : 'PME sans DSI',
      companyName: companyInfo.name,
      companyAddress: companyInfo.address,
      companyPhone: companyInfo.phone,
      companyEmail: companyInfo.email,
      ...formData,
      comments: comments
    };

    try {
      // Générer résumé IA
      const summary = await generateAISummary(formData);
      setAiSummary(summary);

      // Envoyer à Google Sheets
      // REMPLACER PAR VOTRE URL D'APPS SCRIPT QUI ÉCRIT LES DONNÉES
      const SCRIPT_URL ='https://script.google.com/macros/s/AKfycbxuW4Qt_vCaSds3WKkCT8mck3oTcj9X648hhp7YBSlnHjdaiPpCh8bdjECI3xKiIAnucg/exec';
      
      await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...submissionData, aiSummary: summary })
      });

      // Afficher écran résumé
      setView('summary');
      
    } catch (error) {
      console.error('Erreur:', error);
      alert('❌ Erreur lors de l\'enregistrement');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({});
    setComments({});
    setCompanyInfo({ name: '', address: '', phone: '', email: '' });
    setCurrentSection(0);
    setAiSummary('');
    setView('form');
  };

  const renderQuestion = (question) => {
    const value = formData[question.id] || (question.type === 'checkbox' ? [] : '');
    const comment = comments[question.id] || '';

    switch (question.type) {
      case 'radio':
        return (
          <div className="space-y-2">
            {question.options.map((option, idx) => (
              <label key={idx} className="flex items-center p-3 rounded border border-gray-300 hover:border-amber-500 hover:bg-amber-50 cursor-pointer transition">
                <input
                  type="radio"
                  name={question.id}
                  value={option}
                  checked={value === option}
                  onChange={(e) => handleInputChange(question.id, e.target.value)}
                  className="w-4 h-4 text-amber-600"
                />
                <span className="ml-3 text-gray-700">{option}</span>
              </label>
            ))}
            {question.hasOther && (
              <input
                type="text"
                placeholder="Autre (précisez)"
                value={value.startsWith('Autre:') ? value.replace('Autre:', '') : ''}
                onChange={(e) => handleInputChange(question.id, `Autre:${e.target.value}`)}
                className="w-full p-3 border border-gray-300 rounded focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              />
            )}
            {activeComment === question.id ? (
              <div className="mt-2 p-3 bg-gray-50 rounded border border-gray-300">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Commentaire</span>
                  <button onClick={() => setActiveComment(null)} className="text-gray-400 hover:text-gray-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => handleCommentChange(question.id, e.target.value)}
                  rows={2}
                  placeholder="Ajoutez un commentaire..."
                  className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-amber-500"
                />
              </div>
            ) : (
              <button
                onClick={() => setActiveComment(question.id)}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-amber-600 mt-2"
              >
                <MessageSquare className="w-4 h-4" />
                {comment ? 'Modifier commentaire' : 'Ajouter commentaire'}
              </button>
            )}
          </div>
        );

      case 'checkbox':
        return (
          <div className="space-y-2">
            {question.options.map((option, idx) => (
              <label key={idx} className="flex items-center p-3 rounded border border-gray-300 hover:border-amber-500 hover:bg-amber-50 cursor-pointer transition">
                <input
                  type="checkbox"
                  value={option}
                  checked={value.includes(option)}
                  onChange={() => handleInputChange(question.id, option, true)}
                  className="w-4 h-4 text-amber-600 rounded"
                />
                <span className="ml-3 text-gray-700">{option}</span>
              </label>
            ))}
            {question.hasOther && (
              <input
                type="text"
                placeholder="Autre (précisez)"
                className="w-full p-3 border border-gray-300 rounded focus:ring-2 focus:ring-amber-500"
              />
            )}
            {activeComment === question.id ? (
              <div className="mt-2 p-3 bg-gray-50 rounded border border-gray-300">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Commentaire</span>
                  <button onClick={() => setActiveComment(null)} className="text-gray-400 hover:text-gray-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => handleCommentChange(question.id, e.target.value)}
                  rows={2}
                  placeholder="Ajoutez un commentaire..."
                  className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-amber-500"
                />
              </div>
            ) : (
              <button
                onClick={() => setActiveComment(question.id)}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-amber-600 mt-2"
              >
                <MessageSquare className="w-4 h-4" />
                {comment ? 'Modifier commentaire' : 'Ajouter commentaire'}
              </button>
            )}
          </div>
        );

      case 'textarea':
        return (
          <textarea
            value={value}
            onChange={(e) => handleInputChange(question.id, e.target.value)}
            rows={4}
            className="w-full p-3 border border-gray-300 rounded focus:ring-2 focus:ring-amber-500"
            placeholder="Votre réponse..."
          />
        );

      case 'text':
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => handleInputChange(question.id, e.target.value)}
            className="w-full p-3 border border-gray-300 rounded focus:ring-2 focus:ring-amber-500"
            placeholder={question.optional ? 'Optionnel' : 'Votre réponse'}
          />
        );

      default:
        return null;
    }
  };

  // Vue Résumé IA
  if (view === 'summary') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-amber-50">
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white shadow-lg">
          <div className="max-w-4xl mx-auto px-6 py-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-500 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-gray-900" />
              </div>
              <div>
                <h1 className="text-xl font-bold">BJ SEC</h1>
                <p className="text-amber-400 text-sm">Résumé de l'enquête</p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b">
              <FileText className="w-8 h-8 text-amber-600" />
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Résumé automatique</h2>
                <p className="text-sm text-gray-600">Généré par IA - {companyInfo.name}</p>
              </div>
            </div>

            <div className="prose max-w-none">
              <div className="bg-gray-50 rounded-lg p-6 whitespace-pre-wrap text-gray-800 leading-relaxed">
                {aiSummary}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t flex gap-4">
              <button
                onClick={resetForm}
                className="flex-1 px-6 py-3 bg-amber-500 text-white rounded-lg font-semibold hover:bg-amber-600 transition flex items-center justify-center gap-2"
              >
                <ArrowRight className="w-5 h-5" />
                Nouvelle enquête
              </button>
              <button
                onClick={() => setView('dashboard')}
                className="flex-1 px-6 py-3 bg-gray-700 text-white rounded-lg font-semibold hover:bg-gray-800 transition flex items-center justify-center gap-2"
              >
                <FileText className="w-5 h-5" />
                Voir Tableau de données
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Vue Dashboard
  if (view === 'dashboard') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-amber-50">
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white shadow-lg">
          <div className="max-w-6xl mx-auto px-6 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-500 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-gray-900" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">Tableau de données</h1>
                  <p className="text-amber-400 text-sm">Données Google Sheets</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={fetchSheetData}
                  disabled={loadingData}
                  className="px-4 py-2 bg-amber-500 text-gray-900 rounded-lg font-semibold hover:bg-amber-600 transition flex items-center gap-2 disabled:opacity-50"
                >
                  {loadingData ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
                      Chargement...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      Actualiser
                    </>
                  )}
                </button>
                <button
                  onClick={() => setView('form')}
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg font-semibold hover:bg-gray-800 transition"
                >
                  Retour formulaire
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-8">
          {/* Modal de confirmation de suppression */}
          {rowToDelete !== null && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
                <h3 className="text-lg font-bold text-gray-900 mb-4">⚠️ Confirmer la suppression</h3>
                <p className="text-gray-600 mb-6">
                  Êtes-vous sûr de vouloir supprimer cette ligne ?<br />
                  <span className="font-semibold">Cette action est irréversible.</span>
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setRowToDelete(null)}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => confirmDeleteRow(rowToDelete)}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition"
                  >
                    Supprimer définitivement
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tableau des données */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b bg-gray-50">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Données des enquêtes</h2>
                <div className="text-sm text-gray-600">
                  {dashboardData.length} ligne{dashboardData.length > 1 ? 's' : ''}
                </div>
              </div>
            </div>

            {loadingData ? (
              <div className="py-12 text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
                <p className="mt-4 text-gray-600">Chargement des données...</p>
              </div>
            ) : dashboardData.length === 0 ? (
              <div className="py-12 text-center">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">Aucune donnée disponible</p>
                <button
                  onClick={fetchSheetData}
                  className="mt-4 px-4 py-2 bg-amber-500 text-white rounded-lg font-medium hover:bg-amber-600 transition"
                >
                  Charger les données
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      {Object.keys(dashboardData[0]).map((header, idx) => (
                        <th
                          key={idx}
                          className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b"
                        >
                          {header}
                        </th>
                      ))}
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {dashboardData.map((row, rowIndex) => (
                      <tr key={rowIndex} className="hover:bg-gray-50">
                        {Object.values(row).map((cell, cellIndex) => (
                          <td
                            key={cellIndex}
                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 max-w-xs truncate"
                            title={typeof cell === 'string' ? cell : JSON.stringify(cell)}
                          >
                            {typeof cell === 'string' && cell.length > 50
                              ? `${cell.substring(0, 50)}...`
                              : String(cell || '')}
                          </td>
                        ))}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => setRowToDelete(rowIndex)}
                            className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm font-medium hover:bg-red-200 transition"
                          >
                            Supprimer
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination basique */}
            {dashboardData.length > 10 && (
              <div className="px-6 py-4 border-t bg-gray-50 flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  Affichage de 1 à {Math.min(10, dashboardData.length)} sur {dashboardData.length}
                </div>
                <div className="flex gap-2">
                  <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm font-medium hover:bg-gray-300 transition">
                    ← Précédent
                  </button>
                  <button className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm font-medium hover:bg-gray-300 transition">
                    Suivant →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <MessageSquare className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-blue-800">
                  <strong>Note :</strong> Ce tableau affiche les données directement depuis Google Sheets.
                  Pour supprimer une ligne, cliquez sur le bouton "Supprimer". Une double validation sera demandée.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Vue Formulaire principal
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-amber-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-500 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-gray-900" />
              </div>
              <div>
                <h1 className="text-xl font-bold">BJ SEC</h1>
                <p className="text-amber-400 text-sm">Étude Cybersécurité PME</p>
              </div>
            </div>
            
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 hover:bg-gray-700 rounded-lg transition"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>

          {showMenu && (
            <div className="mt-4 pt-4 border-t border-gray-700">
              <button
                onClick={() => { setView('dashboard'); setShowMenu(false); }}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-gray-700 transition"
              >
                <FileText className="w-5 h-5" />
                <span>Voir le tableau des données</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Agent + Type questionnaire */}
      <div className="max-w-4xl mx-auto px-6 py-6">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Agent sur le terrain</label>
              <select
                value={selectedAgent}
                onChange={(e) => setSelectedAgent(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                required
              >
                <option value="">Sélectionner un agent</option>
                {agents.map((agent, idx) => (
                  <option key={idx} value={agent}>{agent}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type de questionnaire</label>
              <div className="flex gap-2">
                <button
                  onClick={() => { setCurrentSurvey('dsi'); setCurrentSection(0); setFormData({}); }}
                  className={`flex-1 px-4 py-3 rounded-lg font-medium transition ${
                    currentSurvey === 'dsi'
                      ? 'bg-amber-500 text-white shadow'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  DSI
                </button>
                <button
                  onClick={() => { setCurrentSurvey('prestataire'); setCurrentSection(0); setFormData({}); }}
                  className={`flex-1 px-4 py-3 rounded-lg font-medium transition ${
                    currentSurvey === 'prestataire'
                      ? 'bg-amber-500 text-white shadow'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Prestataire
                </button>
                <button
                  onClick={() => { setCurrentSurvey('pme'); setCurrentSection(0); setFormData({}); }}
                  className={`flex-1 px-4 py-3 rounded-lg font-medium transition ${
                    currentSurvey === 'pme'
                      ? 'bg-amber-500 text-white shadow'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  PME
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="max-w-4xl mx-auto px-6 pb-4">
        <div className="bg-white rounded-full h-2 shadow-inner overflow-hidden">
          <div
            className="h-full bg-amber-500 transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="text-center text-sm text-gray-600 mt-2 font-medium">
          Section {currentSection + 1} sur {totalSections}
        </p>
      </div>

      {/* Formulaire */}
      <div className="max-w-4xl mx-auto px-6 pb-12">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {currentSection === 0 ? (
            // Section 0: Identification entreprise
            <div>
              <div className="mb-6 pb-4 border-b">
                <h2 className="text-2xl font-bold text-gray-900">{currentSurveyData.title}</h2>
                <p className="text-gray-600 mt-2">{currentSurveyData.intro}</p>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-6">Identification de l'entreprise</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom de l'entreprise <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={companyInfo.name}
                    onChange={(e) => setCompanyInfo({...companyInfo, name: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Adresse complète</label>
                  <input
                    type="text"
                    value={companyInfo.address}
                    onChange={(e) => setCompanyInfo({...companyInfo, address: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Téléphone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={companyInfo.phone}
                    onChange={(e) => setCompanyInfo({...companyInfo, phone: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={companyInfo.email}
                    onChange={(e) => setCompanyInfo({...companyInfo, email: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>
          ) : (
            // Sections questions
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-6 pb-3 border-b border-amber-500">
                {currentSurveyData.sections[currentSection - 1].name}
              </h3>

              <div className="space-y-6">
                {currentSurveyData.sections[currentSection - 1].questions.map((question, idx) => (
                  <div key={question.id} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                    <label className="block text-gray-800 font-semibold mb-4">
                      {idx + 1}. {question.label}
                      {question.optional && <span className="text-gray-400 text-sm ml-2">(optionnel)</span>}
                    </label>
                    {renderQuestion(question)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between items-center mt-8 pt-6 border-t">
            <button
              onClick={() => setCurrentSection(Math.max(0, currentSection - 1))}
              disabled={currentSection === 0}
              className="px-6 py-3 rounded-lg font-semibold transition disabled:opacity-30 disabled:cursor-not-allowed bg-gray-200 text-gray-700 hover:bg-gray-300 flex items-center gap-2"
            >
              <ArrowLeft className="w-5 h-5" />
              Précédent
            </button>

            {currentSection < totalSections - 1 ? (
              <button
                onClick={() => {
                  if (currentSection === 0 && (!companyInfo.name || !companyInfo.phone)) {
                    alert('Nom et téléphone de l\'entreprise obligatoires');
                    return;
                  }
                  setCurrentSection(currentSection + 1);
                }}
                className="px-6 py-3 rounded-lg font-semibold bg-amber-500 text-white hover:bg-amber-600 shadow transition flex items-center gap-2"
              >
                Suivant
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="px-8 py-3 rounded-lg font-bold bg-green-600 text-white hover:bg-green-700 shadow transition disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Génération résumé...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Envoyer
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-4xl mx-auto px-6 pb-8">
        <div className="text-center text-gray-600 text-sm">
          <p>© 2025 Hèviosso IA - Étude confidentielle</p>
        </div>
      </div>
    </div>
  );
};

export default HeviossoSurvey;