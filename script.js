import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
 getFirestore,
 collection,
 addDoc,
 deleteDoc,
 doc,
 onSnapshot,
 orderBy,
 query,
 serverTimestamp,
 getDocs,
 setDoc,
 getDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import {
 getAuth,
 signInWithEmailAndPassword,
 signOut,
 onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const page = document.body.dataset.page;
const participantsRef = collection(db, "participants");
const gagnantsRef = collection(db, "gagnants");
const tirageRef = doc(db, "parametres", "tirage");

let participants = [];
let gagnants = [];
let dernierGagnant = null;
let angleActuel = 0;
const couleurs = ['#ffcc80', '#90caf9', '#a5d6a7', '#f48fb1', '#ce93d8', '#fff59d'];

function genererTicket() {
 const nombre = Math.floor(100000 + Math.random() * 900000);
 return `TAC-${nombre}`;
}

function nettoyerTexte(texte) {
 return (texte || '').replace(/[<>]/g, '').trim();
}

function genererQRCodeTicket(ticket, nom) {
 const zone = document.getElementById('qrcodeTicket');
 if (!zone || typeof QRCode === 'undefined') return;
 zone.innerHTML = '';
 new QRCode(zone, {
  text: `Tombola TAC | Ticket ${ticket} | ${nom}`,
  width: 180,
  height: 180
 });
}

function afficherTicketPublic(participant) {
 const message = document.getElementById('messageParticipant');
 const carte = document.getElementById('ticketParticipant');
 const numero = document.getElementById('numeroTicket');
 const nomTicket = document.getElementById('nomTicket');
 const dateTicket = document.getElementById('dateTicket');
 const lienMail = document.getElementById('lienMailTicket');

 if (message) message.textContent = `Participation validée : ticket ${participant.ticket}`;
 if (carte) carte.classList.remove('cache');
 if (numero) numero.textContent = participant.ticket;
 if (nomTicket) nomTicket.textContent = participant.nom;
 if (dateTicket) dateTicket.textContent = participant.dateTexte;
 if (lienMail && participant.email) {
  const sujet = encodeURIComponent('Votre ticket de tombola TAC');
  const corps = encodeURIComponent(`Bonjour ${participant.nom},\n\nVotre participation est validée.\nNuméro de ticket : ${participant.ticket}\n\nGardez bien ce numéro pour le tirage au sort.`);
  lienMail.href = `mailto:${participant.email}?subject=${sujet}&body=${corps}`;
  lienMail.classList.remove('cache');
 } else if (lienMail) {
  lienMail.classList.add('cache');
 }
 genererQRCodeTicket(participant.ticket, participant.nom);
}

async function ajouterParticipantPublic() {
 const champ = document.getElementById('nomParticipant');
 const champEmail = document.getElementById('emailParticipant');
 const champTelephone = document.getElementById('telephoneParticipant');
 const accord = document.getElementById('accordReglement');
 const nom = nettoyerTexte(champ.value);
 const email = nettoyerTexte(champEmail?.value || '');
 const telephone = nettoyerTexte(champTelephone?.value || '');

 if (nom === '') {
  alert('Veuillez écrire votre nom et prénom.');
  return;
 }

 if (accord && !accord.checked) {
  alert('Veuillez accepter le règlement de la tombola.');
  return;
 }

 const nouveauParticipant = {
  ticket: genererTicket(),
  nom,
  email,
  telephone,
  dateCreation: serverTimestamp(),
  dateTexte: new Date().toLocaleString('fr-FR'),
  source: 'public'
 };

 await addDoc(participantsRef, nouveauParticipant);
 champ.value = '';
 if (champEmail) champEmail.value = '';
 if (champTelephone) champTelephone.value = '';
 if (accord) accord.checked = false;
 afficherTicketPublic(nouveauParticipant);
}

async function ajouterParticipantAdmin() {
 const champ = document.getElementById('nomParticipant');
 const champEmail = document.getElementById('emailParticipantAdmin');
 const nom = nettoyerTexte(champ.value);
 const email = nettoyerTexte(champEmail?.value || '');

 if (nom === '') {
  alert('Veuillez écrire un nom.');
  return;
 }

 await addDoc(participantsRef, {
  ticket: genererTicket(),
  nom,
  email,
  dateCreation: serverTimestamp(),
  dateTexte: new Date().toLocaleString('fr-FR'),
  source: 'admin'
 });
 champ.value = '';
 if (champEmail) champEmail.value = '';
}

function afficherZoneAdmin(utilisateur) {
 const connexion = document.getElementById('connexionAdmin');
 const zoneAdmin = document.getElementById('zoneAdmin');
 if (!connexion || !zoneAdmin) return;

 if (utilisateur) {
  connexion.classList.add('cache');
  zoneAdmin.classList.remove('cache');
  ecouterParticipantsAdmin();
  ecouterGagnantsAdmin();
  chargerDernierGagnant();
 } else {
  connexion.classList.remove('cache');
  zoneAdmin.classList.add('cache');
 }
}

async function connecterAdmin() {
 const email = document.getElementById('emailAdmin').value.trim();
 const motDePasse = document.getElementById('motDePasseAdmin').value;
 const erreur = document.getElementById('erreurConnexion');
 erreur.textContent = '';

 try {
  await signInWithEmailAndPassword(auth, email, motDePasse);
 } catch (e) {
  erreur.textContent = 'Connexion impossible. Vérifiez l’e-mail et le mot de passe.';
 }
}

async function deconnecterAdmin() {
 await signOut(auth);
}

function ecouterParticipantsAdmin() {
 const q = query(participantsRef, orderBy('dateCreation', 'asc'));
 onSnapshot(q, (snapshot) => {
  participants = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  afficherListe();
  dessinerRoue();
 }, () => {
  const liste = document.getElementById('listeParticipants');
  if (liste) liste.innerHTML = '<li>Impossible de charger les participants. Vérifiez les règles Firebase.</li>';
 });
}

function ecouterGagnantsAdmin() {
 const q = query(gagnantsRef, orderBy('dateCreation', 'desc'));
 onSnapshot(q, (snapshot) => {
  gagnants = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  afficherHistoriqueGagnants();
 });
}

async function chargerDernierGagnant() {
 const snap = await getDoc(tirageRef);
 if (snap.exists()) {
  dernierGagnant = snap.data().dernierGagnant || null;
  const resultat = document.getElementById('resultat');
  if (resultat && dernierGagnant) {
   resultat.textContent = `Dernier gagnant : ticket ${dernierGagnant.ticket} - ${dernierGagnant.nom}`;
  }
 }
}

function filtrerParticipants() {
 const recherche = nettoyerTexte(document.getElementById('rechercheParticipant')?.value || '').toLowerCase();
 if (!recherche) return participants;
 return participants.filter(p =>
  (p.nom || '').toLowerCase().includes(recherche) ||
  (p.ticket || '').toLowerCase().includes(recherche) ||
  (p.email || '').toLowerCase().includes(recherche)
 );
}

function mettreAJourTableauDeBord() {
 const total = document.getElementById('totalParticipants');
 const dernier = document.getElementById('dernierInscrit');
 const gagnant = document.getElementById('dernierGagnantDashboard');
 if (total) total.textContent = participants.length;
 if (dernier) {
  const p = participants[participants.length - 1];
  dernier.textContent = p ? `${p.nom} (${p.ticket})` : 'Aucun';
 }
 if (gagnant) gagnant.textContent = dernierGagnant ? `${dernierGagnant.nom} (${dernierGagnant.ticket})` : 'Aucun';
}

function afficherListe() {
 const liste = document.getElementById('listeParticipants');
 const compteur = document.getElementById('compteurParticipants');
 if (!liste) return;

 const visibles = filtrerParticipants();
 liste.innerHTML = '';
 if (compteur) compteur.textContent = `${visibles.length} participant(s) affiché(s) sur ${participants.length} enregistré(s).`;
 mettreAJourTableauDeBord();

 if (visibles.length === 0) {
  liste.innerHTML = '<li>Aucun participant trouvé.</li>';
  return;
 }

 visibles.forEach((participant) => {
  const ligne = document.createElement('li');
  const date = participant.dateTexte || '';
  const email = participant.email ? `<br><small>${participant.email}</small>` : '';
  const telephone = participant.telephone ? `<br><small>Tél. ${participant.telephone}</small>` : '';
  ligne.innerHTML = `<span><strong>Ticket ${participant.ticket}</strong> - ${participant.nom}${email}${telephone}<br><small>${date}</small></span>
  <button class="danger" data-id="${participant.id}">Supprimer</button>`;
  ligne.querySelector('button').addEventListener('click', () => supprimerParticipant(participant.id));
  liste.appendChild(ligne);
 });
}

function afficherHistoriqueGagnants() {
 const liste = document.getElementById('listeGagnants');
 if (!liste) return;
 liste.innerHTML = '';
 if (gagnants.length === 0) {
  liste.innerHTML = '<li>Aucun gagnant enregistré pour le moment.</li>';
  return;
 }
 gagnants.forEach((g) => {
  const ligne = document.createElement('li');
  ligne.innerHTML = `<span><strong>${g.ticket}</strong> - ${g.nom}<br><small>${g.dateTirage || ''}</small></span>`;
  liste.appendChild(ligne);
 });
}

async function supprimerParticipant(id) {
 if (!confirm('Supprimer ce participant ?')) return;
 await deleteDoc(doc(db, 'participants', id));
}

async function toutEffacer() {
 if (!confirm('Voulez-vous vraiment tout effacer ?')) return;
 const snapshot = await getDocs(participantsRef);
 const suppressions = snapshot.docs.map(d => deleteDoc(doc(db, 'participants', d.id)));
 await Promise.all(suppressions);
 dernierGagnant = null;
 await setDoc(tirageRef, { dernierGagnant: null }, { merge: true });
 document.getElementById('resultat').textContent = 'Aucun gagnant pour le moment';
 mettreAJourTableauDeBord();
}

function dessinerRoue() {
 const canvas = document.getElementById('roue');
 if (!canvas) return;
 const ctx = canvas.getContext('2d');
 const centre = canvas.width / 2;
 const rayon = centre - 10;
 ctx.clearRect(0, 0, canvas.width, canvas.height);

 if (participants.length === 0) {
  ctx.beginPath();
  ctx.arc(centre, centre, rayon, 0, Math.PI * 2);
  ctx.fillStyle = '#eeeeee';
  ctx.fill();
  ctx.fillStyle = '#555555';
  ctx.font = '20px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('Ajoutez des participants', centre, centre);
  return;
 }

 const part = (Math.PI * 2) / participants.length;
 participants.forEach((participant, index) => {
  const debut = angleActuel + index * part;
  const fin = debut + part;
  ctx.beginPath();
  ctx.moveTo(centre, centre);
  ctx.arc(centre, centre, rayon, debut, fin);
  ctx.closePath();
  ctx.fillStyle = couleurs[index % couleurs.length];
  ctx.fill();
  ctx.strokeStyle = 'white';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  ctx.translate(centre, centre);
  ctx.rotate(debut + part / 2);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#222';
  ctx.font = 'bold 13px Arial';
  ctx.fillText(participant.ticket, rayon - 15, 5);
  ctx.restore();
 });

 ctx.beginPath();
 ctx.moveTo(centre, 5);
 ctx.lineTo(centre - 14, 35);
 ctx.lineTo(centre + 14, 35);
 ctx.closePath();
 ctx.fillStyle = '#d32f2f';
 ctx.fill();
}

function lancerRoue() {
 if (participants.length === 0) {
  alert('Ajoutez au moins un participant.');
  return;
 }

 const tours = 6 + Math.random() * 4;
 const angleFinal = angleActuel + tours * Math.PI * 2 + Math.random() * Math.PI * 2;
 const duree = 3500;
 const debut = performance.now();
 const angleDepart = angleActuel;

 function animer(temps) {
  const progression = Math.min((temps - debut) / duree, 1);
  const ralenti = 1 - Math.pow(1 - progression, 3);
  angleActuel = angleDepart + (angleFinal - angleDepart) * ralenti;
  dessinerRoue();
  if (progression < 1) requestAnimationFrame(animer);
  else choisirGagnant();
 }
 requestAnimationFrame(animer);
}

async function choisirGagnant() {
 const part = (Math.PI * 2) / participants.length;
 const angleFleche = (Math.PI * 1.5 - angleActuel) % (Math.PI * 2);
 const angleCorrige = angleFleche < 0 ? angleFleche + Math.PI * 2 : angleFleche;
 const indexGagnant = Math.floor(angleCorrige / part) % participants.length;
 dernierGagnant = participants[indexGagnant];
 const gagnantSauvegarde = {
  ticket: dernierGagnant.ticket,
  nom: dernierGagnant.nom,
  email: dernierGagnant.email || '',
  dateTirage: new Date().toLocaleString('fr-FR'),
  dateCreation: serverTimestamp()
 };
 await setDoc(tirageRef, { dernierGagnant: gagnantSauvegarde }, { merge: true });
 await addDoc(gagnantsRef, gagnantSauvegarde);
 document.getElementById('resultat').textContent = `Gagnant : ticket ${dernierGagnant.ticket} - ${dernierGagnant.nom}`;
 mettreAJourTableauDeBord();
}

function exporterPDF() {
 const { jsPDF } = window.jspdf;
 const docPdf = new jsPDF();
 docPdf.setFontSize(18);
 docPdf.text('Résultats de la tombola TAC', 20, 20);
 docPdf.setFontSize(12);
 docPdf.text(`Date : ${new Date().toLocaleString('fr-FR')}`, 20, 32);
 docPdf.text(`Nombre de participants : ${participants.length}`, 20, 40);

 if (dernierGagnant) {
  docPdf.text(`Gagnant : ticket ${dernierGagnant.ticket} - ${dernierGagnant.nom}`, 20, 52);
 } else {
  docPdf.text('Aucun gagnant tiré pour le moment.', 20, 52);
 }

 docPdf.text('Liste des participants :', 20, 68);
 let y = 78;
 participants.forEach((p) => {
  if (y > 280) {
   docPdf.addPage();
   y = 20;
  }
  docPdf.text(`Ticket ${p.ticket} - ${p.nom} - ${p.email || ''} - ${p.telephone || ''} - ajouté le ${p.dateTexte || ''}`, 20, y);
  y += 8;
 });
 docPdf.save('resultats-tombola-tac.pdf');
}

function genererQRCode() {
 const url = document.getElementById('urlSite').value.trim();
 const zone = document.getElementById('qrcode');
 zone.innerHTML = '';

 if (url === '') {
  alert('Collez l’adresse de votre site.');
  return;
 }

 new QRCode(zone, { text: url, width: 180, height: 180 });
}

function brancherBoutons() {
 if (page === 'public') {
  document.getElementById('btnParticiper')?.addEventListener('click', ajouterParticipantPublic);
 }

 if (page === 'admin') {
  document.getElementById('btnConnexion')?.addEventListener('click', connecterAdmin);
  document.getElementById('btnDeconnexion')?.addEventListener('click', deconnecterAdmin);
  document.getElementById('btnAjouterAdmin')?.addEventListener('click', ajouterParticipantAdmin);
  document.getElementById('btnToutEffacer')?.addEventListener('click', toutEffacer);
  document.getElementById('btnExporterPDF')?.addEventListener('click', exporterPDF);
  document.getElementById('btnLancerRoue')?.addEventListener('click', lancerRoue);
  document.getElementById('btnQRCode')?.addEventListener('click', genererQRCode);
  document.getElementById('rechercheParticipant')?.addEventListener('input', afficherListe);

  onAuthStateChanged(auth, (utilisateur) => afficherZoneAdmin(utilisateur));
 }
}

brancherBoutons();
