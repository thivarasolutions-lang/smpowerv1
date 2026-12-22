const cloud = window.FIREBASE_CONFIG;
let db = null;
if (cloud) {
  catalog = [];
  if (window.firebase) { firebase.initializeApp(cloud); db = firebase.firestore(); }
}
