// firebase-messaging-sw.js
/*importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging.js');*/

importScripts('/kiot/resources/js/firebase-app.js');
importScripts('/kiot/resources/js/firebase-messaging.js')

// Initialize Firebase in the service worker
firebase.initializeApp({
	apiKey: "AIzaSyBexI9mEqXPWll81iTsbeEBJHsckSGjEkw",
    authDomain: "kiot-315d4.firebaseapp.com",
    projectId: "kiot-315d4",
    storageBucket: "kiot-315d4.appspot.com",
    messagingSenderId: "1029451414329",
    appId: "1:1029451414329:web:ae8a397bd0ea6a895306e8",
    measurementId: "G-4RHZTT9HMJ"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);

    const notificationTitle = payload.notification.title || 'Background Message Title';
    const notificationOptions = {
        body: payload.notification.body || 'Background Message body.',
        icon: payload.notification.icon || '/firebase-logo.png'
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});