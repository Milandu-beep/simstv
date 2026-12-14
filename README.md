# Simstv

Conçois et code un site web média complet pour SIM'S TV, chaîne médiatique du Kongo Central, RDC.

IDENTITÉ VISUELLE - À RESPECTER STRICTEMENT :
Couleurs uniquement : Noir #0A0A0A fond principal, Noir #000 header, Rouge #E60000 accent / boutons / badges, Blanc #FFFFFF texte et cartes, Gris #AAAAAA texte secondaire.
Logo SIM'S TV fourni en pièce jointe : le mettre en haut à gauche dans le header, et dans le footer. Ne change pas le logo, ne change pas les couleurs.
Style : Moderne, élégant, professionnel, style chaîne TV / site d'actualité comme France 24 / BBC, pas de style boutique, pas de style rose.

STACK :
React + Vite + TypeScript + Tailwind CSS + Supabase (Postgres + Auth + Storage) + Vercel.
Données dans Supabase : tables articles, videos, emissions, categories, messages_contact.
Images : Supabase Storage.

---

1. SITE PUBLIC - 7 PAGES

Header fixe sur toutes les pages : Logo + Menu : Accueil, Actualités, Culture, Vidéos, Nos Émissions, Présentation, Contact + Bouton rouge [Regarder]
Footer sur toutes les pages : Logo, Facebook, TikTok, YouTube, Instagram, Email simstvofficiel@gmail.com, Matadi, Kongo Central, © 2026 SIM'S TV.

PAGE ACCUEIL :
- Hero : Article à la Une avec grande image, badge rouge À LA UNE - KONGO CENTRAL, titre, extrait, bouton Lire l'article
- Colonne droite : 2 petits articles + bloc rouge "BIENTÔT : SIM'S TV EN DIRECT - Le live arrive en V2"
- Section À la Une : Grille 3 cartes articles avec image, catégorie, titre, extrait
- Section Vidéos & Reportages : 3 vidéos avec vignette + bouton Play rouge
- Section Nos Émissions : 3 cartes
- Section Suivez-nous : Liens réseaux sociaux

PAGE ACTUALITÉS :
- Titre, filtres : Tous, Kongo Central, National, International, Sport
- Grille d'articles, clic sur un article = page détail article avec texte complet, image, date, catégorie, bouton Partager WhatsApp / Facebook

PAGE CULTURE ET DIVERTISSEMENT :
- Même structure, filtres : Musique, Artistes, Événements, Culture
- Grille articles culture

PAGE VIDÉOS ET REPORTAGES :
- Grille vidéos YouTube intégrées (iframe YouTube), titre, durée, vues
- Catégories : Reportages, JT 20H, Interviews

PAGE NOS ÉMISSIONS :
- Liste émissions : JT 20H (Chaque soir 20H), Débat du Jour, Culture & Voix (Samedi 18H)
- Chaque émission : image, description, horaire, présentateur

PAGE PRÉSENTATION SIM'S TV :
- Histoire, Mission, Vision, Équipe / Rédaction
- Texte modifiable depuis l'admin

PAGE CONTACT :
- Formulaire : Nom, WhatsApp / Email, Message -> enregistre dans Supabase table messages_contact
- Infos : Email, WhatsApp, Adresse Matadi, Réseaux sociaux

---

2. ADMIN - /admin (protégé par login)

Login admin : email + mot de passe Supabase Auth.
Dashboard : 4 stats : Articles publiés, Vidéos, Émissions, Vues.
Gestion Articles : CRUD complet - Titre, Catégorie, Image (upload), Texte, Statut Publié / Brouillon
Gestion Vidéos : Titre, Lien YouTube, Catégorie, Durée
Gestion Émissions : Nom, Horaire, Présentateur, Description, Image
Gestion Messages : Liste des messages contact, bouton Marquer lu / Supprimer
Gestion Contenu : Modifier textes Présentation, Mission, Vision.

---

3. À NE PAS FAIRE :
- PAS de live en direct pour l'instant, juste le bloc "Bientôt en direct"
- PAS de compte lecteur, PAS de commentaires
- PAS de publicité
- PAS d'autre couleur que Noir / Rouge / Blanc

Responsive Mobile First, car 90% viennent de WhatsApp / TikTok.
Livre le code avec structure dossiers, schéma SQL Supabase, et les 2 interfaces fonctionnelles.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://simstv.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b29bc880-cbf1-56e6-9da3-7d7b74bd8538).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
