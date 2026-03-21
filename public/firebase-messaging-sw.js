/* eslint-disable no-restricted-globals */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyCt1CmnwszarB1dB3ofRXGVzNeBm9vB55w',
  authDomain: 'grouping-94f5a.firebaseapp.com',
  projectId: 'grouping-94f5a',
  storageBucket: 'grouping-94f5a.appspot.com',
  messagingSenderId: '135035020483',
  appId: '1:135035020483:web:512941b279e8541bbcae76',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const { title, body } = payload.notification || {};
  if (!title) return;

  const options = {
    body,
    icon: '/logo192.png',
    badge: '/logo192.png',
    data: payload.data || {},
  };

  self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const data = event.notification.data || {};

  let url = '/';
  if (data.status === '5' && data.senderId) {
    url = '/chat';
  } else if (data.status === '1' && data.annonceId) {
    url = '/showAnnonce';
  } else if (data.status === '0') {
    url = '/showAnnonce';
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      return clients.openWindow(url);
    })
  );
});
