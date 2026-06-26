INSTALLATION TOMBOLA TAC AVEC BASE EN LIGNE GRATUITE FIREBASE

Cette version contient :
- une page publique pour les participants : index.html
- une page administrateur protégée : admin.html
- des tickets au format TAC-123456
- une vraie base en ligne Firestore
- un QR code unique affiché après inscription
- une recherche admin par nom, ticket ou e-mail
- un tableau de bord admin avec le nombre de participants
- un historique des gagnants
- un export PDF réservé à l'administrateur

IMPORTANT SUR L'E-MAIL
L'application prépare un e-mail de confirmation si le participant indique son adresse.
Pour un vrai envoi automatique sans clic, il faut ajouter une extension Firebase payante/avancée ou un service externe comme Brevo, Mailjet ou EmailJS.

1. Créer le projet Firebase
- Allez sur https://console.firebase.google.com
- Créez un nouveau projet.
- Dans votre projet, ajoutez une application Web.
- Copiez la configuration Firebase donnée par Google.

2. Remplir firebase-config.js
- Ouvrez le fichier firebase-config.js.
- Remplacez les valeurs REMPLACER par les valeurs de votre projet Firebase.
- Ne mettez jamais votre mot de passe dans ce fichier.

3. Activer la base de données Firestore
- Dans Firebase, allez dans Firestore Database.
- Cliquez sur Créer une base de données.
- Choisissez le mode production.
- Choisissez une région proche, par exemple europe-west.

4. Activer la connexion administrateur
- Dans Firebase, allez dans Authentication.
- Cliquez sur Commencer.
- Activez le fournisseur E-mail/Mot de passe.
- Ajoutez un utilisateur administrateur avec votre adresse e-mail et un mot de passe.

5. Sécuriser la base
- Dans Firestore Database, allez dans l'onglet Règles.
- Copiez le contenu du fichier firestore.rules.
- Remplacez VOTRE_EMAIL_ADMIN_ICI par votre adresse e-mail administrateur.
- Cliquez sur Publier.

6. Publier sur GitHub Pages
- Envoyez tous les fichiers sur GitHub : index.html, admin.html, script.js, style.css, manifest.json, firebase-config.js, firestore.rules.
- Activez GitHub Pages.
- Partagez le lien index.html aux participants.
- Gardez admin.html pour vous.

IMPORTANT
- Les participants peuvent seulement s'inscrire.
- Ils ne peuvent pas lire la liste complète.
- Ils ne peuvent pas exporter le PDF.
- Ils ne peuvent pas lancer la roue.
- L'administrateur doit se connecter avec l'adresse e-mail créée dans Firebase Authentication.

MISE À JOUR DESIGN PUBLIC
Cette version ajoute un nouveau design sur la page publique index.html :
- fond plein écran aux couleurs d'Avesnes-le-Comte ;
- logo Notre Volonté en haut à gauche ;
- logo La Grande Tombola de l'été en haut à droite ;
- logo Village Patrimoine intégré dans l'accueil ;
- formulaire modernisé ;
- champ téléphone facultatif ;
- case d'acceptation du règlement avant inscription.

IMPORTANT
Ne supprimez pas le dossier assets, car il contient les images du fond et des logos.
