# MilDevApp — Site vitrine statique (GitHub Pages)

Site vitrine en HTML, CSS et JavaScript purs, sans dépendance ni étape de compilation, prêt pour un hébergement direct sur **GitHub Pages**.

## Fichiers du site

- `index.html` — Page d'accueil complète (en-tête, accueil, fonctionnalités, captures, FAQ, contact, confidentialité, pied de page)
- `privacy.html` — Page dédiée à la politique de confidentialité
- `404.html` — Page de secours pour les liens introuvables sur GitHub Pages
- `style.css` — Feuille de style mobile-first avec variables `:root` personnalisables
- `script.js` — Interactions (menu mobile, accordéon FAQ, modale de téléchargement, visionneuse de captures, copie d'e-mail et validation de formulaire)
- `images/capture1.png` à `images/capture3.png` — Captures d'écran de l'application
- `favicon.svg` & `.nojekyll` — Icône d'onglet et désactivation de Jekyll sur GitHub Pages

## Déployer sur GitHub Pages

1. Envoyez les fichiers sur votre dépôt GitHub (branche `main`).
2. Dans **Settings → Pages** sur GitHub :
   - **Option A (la plus simple)** : choisissez **Deploy from a branch**, branche `main` et dossier `/ (root)`.
   - **Option B (automatisée)** : choisissez **GitHub Actions** ; le workflow `.github/workflows/pages.yml` publie uniquement les fichiers statiques du site à chaque push sur `main`.
