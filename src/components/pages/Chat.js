import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '../../styles/Chat.scss';
import iconRetour from '../../assets/iconRetour.svg';
import filtre_chat from '../../assets/filtre_chat.svg';
import notification from '../../assets/notification.svg';
import message from '../../assets/message.svg';
import grouping_admin from '../../assets/grouping_admin.svg';
import close_red from '../../assets/close_red.svg';
import sms_user from '../../assets/sms_user.svg';
import sms_user2 from '../../assets/user_sms2.svg';
import plus from '../../assets/plus.svg';
import envoyer from '../../assets/envoyer.svg';
import tofProfil from '../../assets/profile.png';
import micro from '../../assets/micro.svg';
import ChatSend from '../ChatSend';
import ChatReceive from '../ChatReceive';
import io from 'socket.io-client';
import DOMPurify from 'dompurify';
import SEO from '../SEO';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMicrophone, faKeyboard, faExclamationCircle } from '@fortawesome/free-solid-svg-icons';
import useUserSession from '../useUserSession';
import { getToken } from '../sessionManager';

const speechSupported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

function Chat() {
  const { t, i18n } = useTranslation();
  const { user, loading, setNbnotif } = useUserSession();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [itemNavig, setItemNavig] = useState([]);
  const textareaRef = useRef(null); // Création du ref
  const dataItem = useLocation();
  const { dataAllAnnounces } = dataItem.state || {};
  const [openChat, setOpenChat]=useState(false);//etat permettant de savoir si on affiche ou non la conversation
  const [openChatClicked, setOpenChatClicked]=useState(false);//etat permettant de savoir si on a cliqué sur une conversation
  const [isUsersChat, setIsUsersChat]=useState(false);//etat permettant d'afficher ou non les utilisateurs avec qui l'utilisateur connecté converse
  const [isLoaderUsersChat, setIsLoaderUsersChat]=useState(false); //spinner de chargement de conversation
  const [formattedMessages, setFormattedMessages] = useState([]);;//etat permettant d'afficher ou non les utilisateurs avec qui l'utilisateur connecté converse
  const [conversations, setConversations] = useState([]);//conversations triées par recepteur différent du user
  const [currentUserReceiver, setCurrentUserReceiver]= useState(null);//le recepteur de la conversation active
  const [sortedConversations, setSortedConversations] = useState([]); //conversation trié
  const [notifs, setNotifs] = useState([]);
  const [notifsLoaded, setNotifsLoaded] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [conversationFilter, setConversationFilter] = useState('all');
  const [isRecording, setIsRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingMedia, setPendingMedia] = useState(null); // { file, type, previewUrl }
  const [previewImage, setPreviewImage] = useState(null); // URL de l'image à prévisualiser
  const [mobileChatOpen, setMobileChatOpen] = useState(false); // Mobile: show chat panel instead of list
  const [showMicModal, setShowMicModal] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const [dictateError, setDictateError] = useState(null);
  const [showWarning, setShowWarning] = useState(true);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const commandFiredRef = useRef(false);
  const manualStopRef = useRef(false);
  const audioChunksRef = useRef([]);
  const fileInputRef = useRef(null);
  const token = getToken();
  const socket = useRef(null); // On stocke l'instance du socket dans un ref

  //fonction permettant de formater la date
  const timeElapsed = (date) => {
    const now = new Date();
    const past = new Date(date);
    const diffInSeconds = Math.floor((now - past) / 1000);

    if (diffInSeconds < 60) {
      return `${diffInSeconds} ${t('time.secondsShort')}`;
    }

    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
      return `${diffInMinutes} ${t('time.minutesShort')}`;
    }

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
      return `${diffInHours} ${t('time.hoursShort')}`;
    }

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) {
      return `${diffInDays} ${t('time.daysShort')}`;
    }

    const diffInWeeks = Math.floor(diffInDays / 7);
    if (diffInWeeks < 4) {
      return `${diffInWeeks} ${t('time.weeksShort')}`;
    }

    const diffInMonths = Math.floor(diffInDays / 30);
    if (diffInMonths < 3) {
      return `${diffInMonths} ${t('time.monthsShort')}`;
    }

    const diffInQuarters = Math.floor(diffInMonths / 3);
    if (diffInQuarters < 4) {
      return `${diffInQuarters} ${t('time.quartersShort')}`;
    }

    const diffInYears = Math.floor(diffInMonths / 12);
    return `${diffInYears} ${diffInYears > 1 ? t('time.yearsShort') : t('time.yearShort')}`;
  }
  // Récupérer les notifications
  useEffect(() => {
    if (token) {
      fetch(`${process.env.REACT_APP_API_URL}/api/notification/getnotifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ startAt: 0 })
      })
      .then(res => res.json())
      .then((result) => {
        if (result.notifs) {
          setNotifs(result.notifs);
        }
        setNotifsLoaded(true);
      })
      .catch(() => setNotifsLoaded(true));
    }
  }, [token]);

  // Supprimer une notification
  const deleteNotif = (notifId) => {
    if (!token || !notifId) return;
    fetch(`${process.env.REACT_APP_API_URL}/api/notification/deletenotif`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ _id: notifId })
    })
    .then(res => res.json())
    .then(() => {
      setNotifs(prev => prev.filter(n => n._id !== notifId));
    })
    .catch(() => {});
  };

  //on met en place des écouteurs pour recevoir les messages en temps réel.
  useEffect(() => {
    if (token) {
      socket.current = io(`${process.env.REACT_APP_API_URL}`, {
        auth: { token },
      });
  
      socket.current.on("connect", () => {
      });
  
      socket.current.on("messageReceived", (message) => {
        // status "pending" : déjà ajouté localement, on ignore
        if (message.status === "pending") return;

        const senderId = typeof message.sender === 'object' ? message.sender?._id : message.sender;

        // status "sent" et sender === user courant : mettre à jour le message pending → sent
        if (message.status === "sent" && String(senderId) === String(user?.uid)) {
          const cId = message.clientId;
          setMessages((prev) =>
            prev.map((msg) =>
              msg.status === "pending" && msg.clientId === cId
                ? { ...msg, _id: message._id, status: "sent", date: message.date }
                : msg
            )
          );
          setConversations((prev) =>
            prev.map((conv) => ({
              ...conv,
              messages: conv.messages.map((msg) =>
                msg.status === "pending" && msg.clientId === cId
                  ? { ...msg, _id: message._id, status: "sent", date: message.date }
                  : msg
              ),
            }))
          );
        }

        // status "sent" et sender !== user courant : message reçu d'un autre utilisateur via room
        if (message.status === "sent" && String(senderId) !== String(user?.uid)) {
          // Normaliser le sender en objet
          const normalized = {
            ...message,
            sender: typeof message.sender === 'string' ? { _id: message.sender } : message.sender,
          };

          // Déduplication : ignorer si le message existe déjà
          setMessages((prev) => {
            const exists = prev.some((m) =>
              (normalized._id && m._id === normalized._id) ||
              (normalized.clientId && m.clientId === normalized.clientId)
            );
            return exists ? prev : [...prev, normalized];
          });

          setConversations((prev) => {
            const conv = prev.find((c) => c.user._id === String(senderId));
            if (conv) {
              return prev.map((c) => {
                if (c.user._id !== String(senderId)) return c;
                const exists = c.messages.some((m) =>
                  (normalized._id && m._id === normalized._id) ||
                  (normalized.clientId && m.clientId === normalized.clientId)
                );
                return exists ? c : { ...c, messages: [...c.messages, normalized] };
              });
            }
            return [...prev, { user: normalized.sender, messages: [normalized] }];
          });

          setIsUsersChat(true);
        }
      });

      socket.current.on("messageStatusUpdate", (update) => {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.clientId === update.clientId
              ? { ...msg, _id: update._id, status: update.status, date: update.date }
              : msg
          )
        );
        setConversations((prev) =>
          prev.map((conv) => ({
            ...conv,
            messages: conv.messages.map((msg) =>
              msg.clientId === update.clientId
                ? { ...msg, _id: update._id, status: update.status, date: update.date }
                : msg
            ),
          }))
        );
      });

      socket.current.on("userStatusChanged", (data) => {
        setOnlineUsers(data.usersConnected || []);
      });

      return () => {
        socket.current.disconnect();
      };
    }
  }, [token]);

  


  useEffect(() => {
    // Appliquer le tri chaque fois que les conversations changent
    const sorted = [...conversations].sort(
      (a, b) =>
        new Date(b.messages[b.messages.length - 1].date) -
        new Date(a.messages[a.messages.length - 1].date)
    );
    setSortedConversations(sorted);
  }, [conversations]); // Re-trier uniquement si l'état conversations change

  // Filtrer les conversations selon la recherche et le filtre actif
  const filteredConversations = sortedConversations.filter((conv) => {
    // Filtre par recherche
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const nameMatch = conv.user?.name?.toLowerCase().includes(query);
      const msgMatch = conv.messages?.[conv.messages.length - 1]?.text?.toLowerCase().includes(query);
      if (!nameMatch && !msgMatch) return false;
    }
    // Filtre par type
    if (conversationFilter === 'unread') {
      const lastMsg = conv.messages?.[conv.messages.length - 1];
      return lastMsg && lastMsg.senderId !== user?.uid && !lastMsg.read;
    }
    if (conversationFilter === 'online') {
      return onlineUsers.includes(conv.user?._id);
    }
    return true;
  });

  // **Fonction pour envoyer un message au serveur websocket**
/*   const sendMessageToServer = async (receiverId, text) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/message/addmessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          _id: receiverId,
          text,
        }),
      });

      const savedMessage = await response.json(); // Message avec ID et date générés par le serveur
      //console.log(savedMessage)
      return savedMessage;
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message :', error);
      return null;
    }
  }; */

  // Fonction pour ajouter un message avec seulement l'ID du sender
  const addMessageToUser = (user1, text) => {
    // Sanitiser le texte du message contre les attaques XSS
    const sanitizedText = DOMPurify.sanitize(text, { ALLOWED_TAGS: [] });
    if (!sanitizedText.trim()) return;

    // Générer un clientId unique pour le suivi pending → sent
    const clientId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Créer le message temporaire avec le statut "pending"
    const newMessage = {
      clientId,
      text: sanitizedText,
      date: new Date(),
      sender: {
        _id: user.uid,
        name: user.name,
        email: user.email,
        photo: user.photoURL,
      },
      status: "pending",
    };

    const roomId = [user.uid, user1._id].sort().join("-");

    // Envoyer le message au serveur via Socket.IO
    socket.current.emit("sendMessage", {
      user1 : user1,
      roomId1:roomId,
      receiverId: user1._id,
      message: newMessage,
      clientId,
    });
  
    // Mise à jour de l'état des conversations
    setConversations((prevConversations) => {
      const existingConversation = prevConversations.find(
        (item) => item.user._id === user1._id
      );
  
      if (existingConversation) {
        // Si la conversation existe, ajouter le message à la conversation
        return prevConversations.map((item) =>
          item.user._id === user1._id
            ? { ...item, messages: [...item.messages, newMessage] }
            : item
        );
      } else {
        // Sinon, créer une nouvelle conversation
        const newConversation = {
          user: currentUserReceiver,  // Remplacer avec les infos du destinataire
          messages: [newMessage],
        };
        return [...prevConversations, newConversation];
      }
    });
  
    // Mise à jour de l'état des messages
    setMessages((prevMessages) => {
      const validMessages = Array.isArray(prevMessages) ? prevMessages : [];
      return [...validMessages, newMessage];
    });
  
    setIsUsersChat(true);  // Affiche la section des chats utilisateurs
  };
  
  //écouteurs pour recevoir les messages envoyés par d'autres utilisateurs en temps réel.
  useEffect(() => {
    if (socket.current) {
      const handler = (data) => {
        //on verifie si l'utilisateur est le destinataire de la notification
        if (user?.uid === data.receiverId) {
          setNbnotif(prev => prev + 1)

          // Normaliser le sender en objet si c'est un string
          const msg = { ...data.message };
          if (typeof msg.sender === 'string') {
            msg.sender = { _id: msg.sender };
          }

          // Déduplication : ne pas ajouter si déjà présent
          setMessages((prevMessages) => {
            const exists = prevMessages.some((m) =>
              (msg._id && m._id === msg._id) ||
              (msg.clientId && m.clientId === msg.clientId)
            );
            return exists ? prevMessages : [...prevMessages, msg];
          });

          // Mettre à jour les conversations
          setConversations((prevConversations) => {
            const existingConv = prevConversations.find((conv) => conv.user._id === data.senderId);

            if (existingConv) {
              return prevConversations.map((conv) => {
                if (conv.user._id === data.senderId) {
                  const messageExists = conv.messages.some((m) => m._id === msg._id);
                  if (messageExists) {
                    return {
                      ...conv,
                      messages: conv.messages.map((m) =>
                        m._id === msg._id ? { ...m, status: msg.status } : m
                      ),
                    };
                  }
                  return { ...conv, messages: [...conv.messages, msg] };
                }
                return conv;
              });
            }

            // Nouvelle conversation : créer l'entrée avec les infos du sender
            return [...prevConversations, {
              user: msg.sender,
              messages: [msg],
            }];
          });

          setIsUsersChat(true);
        }
      };

      socket.current.on("newMessageNotification", handler);
      return () => { socket.current.off("newMessageNotification", handler); };
    }
  }, [user]);
  useEffect(() => {
  }, [conversations])
  
  //s'assurer que le client rejoint la bonne room (salle de discussion) lorsqu'une conversation commence
 /*  useEffect(() => {
    if (socket.current && currentUserReceiver) {
      const roomId = [user.uid, currentUserReceiver._id].sort().join("-");
      socket.current.emit("joinRoom", { receiverId: currentUserReceiver._id });
    }
  }, [currentUserReceiver]); */
  /* useEffect(() => {
    if (socket.current && currentUserReceiver) {
      //const roomId = [user.uid, currentUserReceiver._id].sort().join("-");
      socket.current.emit("joinRoom", { receiverId:currentUserReceiver._id }); // Joindre la bonne room
    }
  }, [currentUserReceiver]); */
  
  //Filtrer les messages pour la conversation active
  useEffect(() => {
    if (currentUserReceiver) {
      const filteredMessages = messages.filter(
        (msg) =>
          (msg.sender?._id === currentUserReceiver?._id && user?.uid !== msg.sender?._id) || // Messages envoyés par le receveur actuel
          (msg.sender?._id === user?.uid && currentUserReceiver?._id !== user?.uid) // Messages envoyés par l'utilisateur actuel au receveur
      );
      setFormattedMessages(filteredMessages);
    }
  }, [messages, currentUserReceiver, user?.uid]);
  
  



  useEffect(() => {
    if (user && dataAllAnnounces && Object.keys(dataAllAnnounces).length > 0 && !!conversations && !openChatClicked) {
      setOpenChat(true)
      setMobileChatOpen(true)
      const findUserAndMessagesById = (id) => {
        const result = conversations.find((item) => item.user?._id === id);
        if (result) {
          return { user: result.user, messages: result.messages };
        }
        else{
          return { user: dataAllAnnounces.user, messages: [] }; // Si l'utilisateur n'est pas trouvé
        }
      };
      //on recupère l'id de l'utilisateur avec qui on souhaite partagé
      const idUser_convers = dataAllAnnounces.user._id;

      //on recupère l'utilisateur et sa conversation
      const result = findUserAndMessagesById(idUser_convers);

      setMessages(result?.messages)
      setCurrentUserReceiver(result?.user)

      if (currentUserReceiver && socket.current && user.uid!==currentUserReceiver._id) {
        const roomId = [user.uid, currentUserReceiver._id].sort().join("-");
        //const roomId = [user.uid, currentUserReceiver._id].sort().join("-");
        socket.current.emit("joinRoom", { roomId1 : roomId }); // Joindre la bonne room
        
      }
    }
  }, [dataAllAnnounces, user, conversations])

  useEffect(() => {
    if (token) {
      //console.log(user)
      fetch(`${process.env.REACT_APP_API_URL}/api/message/getMessagesById/`, {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}` // Ajouter l'en-tête Authorization
          },
          body:JSON.stringify({ startAt: 0 })
      })
      .then(res => res.json())
      .then(
        (result) => {
          setIsLoaderUsersChat(true)
          if (result.groupedMessages.length>0) {
            setIsUsersChat(true);
            const grouped = result.groupedMessages.sort(
              (a, b) => new Date(b.messages[b.messages.length - 1].date) - new Date(a.messages[a.messages.length - 1].date)
            )
            setConversations(grouped);
          } else {
            setIsUsersChat(false)
          } 
        },
        (error) => {
          /* setIsLoaded(true);
          setError(error); */
        }
      );
    }
  }, [])  //autre dépendance : user, dataAllAnnounces




  const sendMessage = (e) => {
    e.preventDefault();
    // Un utilisateur ne peut pas s'envoyer un message à lui-même
    if (currentUserReceiver?._id && user?.uid && String(currentUserReceiver._id) === String(user.uid)) {
      return;
    }
    //on ajoute le message
    addMessageToUser(
      currentUserReceiver, // ID de l'utilisateur cible
      textareaRef.current.value, // Texte du message
    );
    textareaRef.current.value = '';
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { // Vérifie si c'est 'Entrée' sans Shift
      e.preventDefault(); // Empêche l'ajout d'une nouvelle ligne
      sendMessage(e); // Soumission du message
    }
  };
  // Upload d'un fichier media (image, document, audio)
  const uploadAndSendMedia = async (file, mediaType) => {
    if (!currentUserReceiver || !token || uploading) return;
    // Un utilisateur ne peut pas s'envoyer un message à lui-même
    if (user?.uid && String(currentUserReceiver._id) === String(user.uid)) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('user1', user.uid);
      formData.append('user2', currentUserReceiver._id);
      formData.append('type', mediaType);

      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/message/addmessagewithmedia`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });

      const data = await response.json();
      if (data.status === 0 && data.url) {
        const clientId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const roomId = [user.uid, currentUserReceiver._id].sort().join("-");

        const newMessage = {
          clientId,
          text: '',
          url: data.url,
          type: mediaType,
          date: new Date(),
          sender: { _id: user.uid, name: user.name, email: user.email, photo: user.photoURL },
          status: "pending",
        };

        socket.current.emit("sendMessage", {
          user1: currentUserReceiver,
          roomId1: roomId,
          receiverId: currentUserReceiver._id,
          message: newMessage,
          clientId,
          url: data.url,
          id: true,
        });

        setConversations((prev) => {
          const existing = prev.find((item) => item.user._id === currentUserReceiver._id);
          if (existing) {
            return prev.map((item) =>
              item.user._id === currentUserReceiver._id
                ? { ...item, messages: [...item.messages, newMessage] }
                : item
            );
          }
          return [...prev, { user: currentUserReceiver, messages: [newMessage] }];
        });

        setMessages((prev) => [...(Array.isArray(prev) ? prev : []), newMessage]);
        setIsUsersChat(true);
      }
    } catch (err) {
      console.error("Erreur upload media :", err);
    } finally {
      setUploading(false);
    }
  };

  // Gestion du file picker (bouton +)
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    let mediaType = "image";
    if (file.type === "application/pdf") mediaType = "document";
    else if (file.type.startsWith("image/")) mediaType = "image";

    const previewUrl = URL.createObjectURL(file);
    setPendingMedia({ file, type: mediaType, previewUrl });
    e.target.value = '';
  };

  // Confirmer l'envoi du media en prévisualisation
  const confirmSendMedia = () => {
    if (!pendingMedia) return;
    uploadAndSendMedia(pendingMedia.file, pendingMedia.type);
    cancelPendingMedia();
  };

  // Annuler la prévisualisation
  const cancelPendingMedia = () => {
    if (pendingMedia?.previewUrl) URL.revokeObjectURL(pendingMedia.previewUrl);
    setPendingMedia(null);
  };

  // Gestion de l'enregistrement audio (icone micro)
  const toggleRecording = async () => {
    if (isRecording) {
      // Arreter l'enregistrement
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
        mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
    } else {
      // Demarrer l'enregistrement
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const audioFile = new File([audioBlob], `audio_${Date.now()}.webm`, { type: 'audio/webm' });
          const previewUrl = URL.createObjectURL(audioBlob);
          setPendingMedia({ file: audioFile, type: "audio", previewUrl });
          stream.getTracks().forEach((track) => track.stop());
        };

        mediaRecorderRef.current = mediaRecorder;
        mediaRecorder.start();
        setIsRecording(true);
      } catch (err) {
        console.error("Erreur acces microphone :", err);
      }
    }
  };

  // Ouvrir le modal et choisir "Enregistrer un audio"
  const handleRecordAudio = () => {
    setShowMicModal(false);
    toggleRecording();
  };

  // Choisir "Dicter le message" (Speech-to-Text) avec commandes vocales
  const handleDictate = () => {
    setShowMicModal(false);
    setDictateError(null);
    commandFiredRef.current = false;
    manualStopRef.current = false;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = i18n.language === 'fr' ? 'fr-FR' : 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognitionRef.current = recognition;

    recognition.onresult = (event) => {
      if (commandFiredRef.current) return;

      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += text;
        } else {
          interimTranscript += text;
        }
      }

      const fullText = finalTranscript + interimTranscript;
      const lower = fullText.toLowerCase().trim();

      // Commande "Grouping supprime" — efface tout et continue la dictée
      if (lower.includes('grouping supprime') || lower.includes('grouping delete')) {
        commandFiredRef.current = true;
        textareaRef.current.value = '';
        recognition.stop();
        setTimeout(() => {
          commandFiredRef.current = false;
          try { recognition.start(); } catch(e) {}
        }, 200);
        return;
      }

      // Commande "Grouping envoie" — envoie le message et continue la dictée
      if (lower.includes('grouping envoie') || lower.includes('grouping send')) {
        commandFiredRef.current = true;
        const cleanText = fullText
          .replace(/grouping envoie/gi, '')
          .replace(/grouping send/gi, '')
          .trim();
        recognition.stop();
        if (cleanText.length === 0) {
          textareaRef.current.value = '';
          setDictateError(t('chat.dictateEmptyError'));
          setTimeout(() => setDictateError(null), 4000);
        } else {
          addMessageToUser(currentUserReceiver, cleanText);
          textareaRef.current.value = '';
        }
        // Relancer la dictée après l'envoi
        setTimeout(() => {
          commandFiredRef.current = false;
          try { recognition.start(); } catch(e) {}
        }, 200);
        return;
      }

      // Commande "Grouping stop" — arrête la dictée
      if (lower.includes('grouping stop')) {
        commandFiredRef.current = true;
        manualStopRef.current = true;
        recognition.stop();
        recognitionRef.current = null;
        setIsDictating(false);
        // Nettoyer la commande du textarea
        const cleanText = fullText.replace(/grouping stop/gi, '').trim();
        textareaRef.current.value = cleanText;
        return;
      }

      // Commande "Grouping accueil" — arrête et redirige vers l'accueil
      if (lower.includes('grouping accueil') || lower.includes('grouping home')) {
        commandFiredRef.current = true;
        manualStopRef.current = true;
        recognition.stop();
        recognitionRef.current = null;
        setIsDictating(false);
        navigate('/');
        return;
      }

      // Pas de commande : afficher le texte dicté
      textareaRef.current.value = fullText;
    };

    // Auto-restart : la dictée ne s'arrête que sur commande ou clic micro
    recognition.onend = () => {
      if (manualStopRef.current) return;
      // Redémarrer automatiquement si pas d'arrêt manuel
      commandFiredRef.current = false;
      setTimeout(() => {
        if (recognitionRef.current === recognition && !manualStopRef.current) {
          try { recognition.start(); } catch(e) {}
        }
      }, 200);
    };

    recognition.onerror = (e) => {
      // En cas d'erreur fatale (pas "no-speech"), arrêter
      if (e.error !== 'no-speech' && e.error !== 'aborted') {
        manualStopRef.current = true;
        recognitionRef.current = null;
        setIsDictating(false);
      }
    };

    recognition.start();
    setIsDictating(true);
  };

  const stopDictation = () => {
    manualStopRef.current = true;
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsDictating(false);
  };

  //ouverture du chat
  const handleOpenChat = (user1, messages) =>{

    if ((dataAllAnnounces && Object.keys(dataAllAnnounces).length === 0) || socket.current) {
      
      const roomId = [user.uid, user1._id].sort().join("-");
      //const roomId = [user.uid, currentUserReceiver._id].sort().join("-");
      socket.current.emit("joinRoom", { roomId1 : roomId }); // Joindre la bonne room
        
      
    }
    setSelectedNotif(null)
    setOpenChat(true)
    setMessages(messages)
    setCurrentUserReceiver(user1)
    setOpenChatClicked(true)
    setMobileChatOpen(true)

    // Marquer les messages comme lus
    if (token && user1?._id) {
      fetch(`${process.env.REACT_APP_API_URL}/api/message/getmessages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ user2: user1._id, startAt: 0 })
      })
      .then(res => res.json())
      .then(() => {
        setNbnotif(prev => Math.max(0, prev - 1));
      })
      .catch(() => {});
    }
  }

  const goBack = () => {
    navigate(-1); // -1 revient à la page précédente
  };

  const handleMobileBack = () => {
    setMobileChatOpen(false);
    setOpenChat(false);
  };

  return (
    <>
    <SEO titleKey="seo.homeTitle" descriptionKey="seo.homeDescription" path="/chat" noIndex />
    <div className={`Chat${mobileChatOpen ? ' mobile-chat-open' : ''}`}>
      <div className='Chat_left'>
        <div className='Chat_left_top'>
          <div className='goBack' onClick={goBack}>
              <img src={iconRetour} alt='Retour'/>
          </div>
          <h1>{t('chat.inbox')}</h1>
        </div>
        <div className='Chat_left_search'>
          <div className='Chat_left_search_inside'>
            <input type='text' placeholder={t('chat.search')} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}/>
            <div className='Chat_left_search_inside_filter'>
              <img src={filtre_chat} alt='Filtre' onClick={() => setShowFilterDropdown(!showFilterDropdown)}/>
              {showFilterDropdown && (
                <div className='Chat_left_search_inside_filter_dropdown'>
                  <div className={`Chat_left_search_inside_filter_dropdown_item ${conversationFilter === 'all' ? 'active' : ''}`} onClick={() => { setConversationFilter('all'); setShowFilterDropdown(false); }}>
                    {t('chat.filterAll')}
                  </div>
                  <div className={`Chat_left_search_inside_filter_dropdown_item ${conversationFilter === 'unread' ? 'active' : ''}`} onClick={() => { setConversationFilter('unread'); setShowFilterDropdown(false); }}>
                    {t('chat.filterUnread')}
                  </div>
                  <div className={`Chat_left_search_inside_filter_dropdown_item ${conversationFilter === 'online' ? 'active' : ''}`} onClick={() => { setConversationFilter('online'); setShowFilterDropdown(false); }}>
                    {t('chat.filterOnline')}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className='Chat_left_notification'>
          <h2>
            <img src={notification} alt='cloche de notification'/>
            <span>{t('chat.notification')}</span>
          </h2>
          <div className='Chat_left_notification_inside'>
            {notifsLoaded ? (
              notifs.length > 0 ? (
                notifs.map((notif) => (
                  <div key={notif._id} className={`Chat_left_notification_inside_item${selectedNotif?._id === notif._id ? ' Chat_left_notification_inside_item--active' : ''}`} onClick={() => { setSelectedNotif(notif); setOpenChat(false); setOpenChatClicked(false); setMobileChatOpen(true); }} style={{ cursor: 'pointer' }}>
                    <div className='Chat_left_notification_inside_item_photo'>
                      <img src={grouping_admin} alt='icon de grouping'/>
                    </div>
                    <div className='Chat_left_notification_inside_item_content'>
                      <h3>{notif.title}</h3>
                      <p>{notif.body}</p>
                    </div>
                    <div className='Chat_left_notification_inside_item_close'>
                      <img src={close_red} alt='supprimer notification' onClick={(e) => { e.stopPropagation(); deleteNotif(notif._id); if (selectedNotif?._id === notif._id) setSelectedNotif(null); }} style={{ cursor: 'pointer' }}/>
                      <span>{timeElapsed(notif.date)}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className='text-muted p-2'>{t('chat.noNotifications')}</div>
              )
            ) : (
              <div className='spinner-border text-muted'></div>
            )}
          </div>
        </div>
        <div className='Chat_left_message'>
          <h2>
            <img src={message} alt='cloche de message'/>
            <span>{t('chat.conversations')}</span>
          </h2>
          <div className='Chat_left_message_inside'>
            {
              isLoaderUsersChat ? 
              (
                isUsersChat ?

                filteredConversations.map(({ user, messages }) => {
                  // Trier les messages par date décroissante
                  const sortedMessages = (messages || []).sort((a, b) => new Date(b.date) - new Date(a.date));
                
                  return (
                    <div 
                      key={user?._id}
                      className='Chat_left_message_inside_item'
                      onClick={() => handleOpenChat(user, sortedMessages)}
                    >
                      <div className='Chat_left_message_inside_item_photo'>
                        <img
                          src={user?.photo && user?.photo !== null ? user?.photo : tofProfil}
                          alt='icon user'
                          onError={(e) => {
                            e.target.src = tofProfil;
                          }}
                        />
                        {onlineUsers.includes(user?._id) && (
                          <span className='online-indicator'></span>
                        )}
                      </div>
                      <div className='Chat_left_message_inside_item_content'>
                        <h3>{user?.name}</h3>
                        <p>{
                          sortedMessages[0]?.type === 'image'
                            ? '📷 Image'
                            : sortedMessages[0]?.type === 'audio'
                            ? '🎤 Audio'
                            : sortedMessages[0]?.type === 'document'
                            ? '📄 Document'
                            : sortedMessages[0]?.text
                        }</p>
                      </div>
                      <div className='Chat_left_message_inside_item_close'>
                        <span></span>
                        <span>{timeElapsed(sortedMessages[0]?.date)}</span> {/* Date du dernier message */}
                      </div>
                    </div>
                  );
                })                
                :
                <div className='text-danger'>{t('chat.noConversations')}</div>
              )
              :
              <div className='spinner-border text-muted'></div>
            }
          </div>
        </div>
      </div>
      {
        openChat ?
        <div className='Chat_right'>
          <div className='Chat_right_top'>
            <button className='chat-mobile-back' onClick={handleMobileBack}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>
            <img
              src={(dataAllAnnounces && !openChatClicked) ? (dataAllAnnounces?.user?.photo || tofProfil)  : (currentUserReceiver?.photo || tofProfil)}
              alt='icon receiver'
              className='chat_right_top_img'
              onError={(e) => {
                e.target.src = tofProfil; // tofSubstitution est votre URL d'image de substitution
              }}
            />
            <div className='Chat_right_top_name'>
              <h2>{(dataAllAnnounces && !openChatClicked) ? dataAllAnnounces?.user.name  : currentUserReceiver?.name}</h2>
              {currentUserReceiver && onlineUsers.includes(currentUserReceiver._id) && (
                <span className='online-status-text'>{t('chat.online')}</span>
              )}
              <h4>{(dataAllAnnounces && !openChatClicked) && dataAllAnnounces?.sum+' '+t('chat.sharesCompleted')}</h4>
            </div>
          </div>
          <div className='Chat_right_content'>
            <div className='Chat_right_content_inside'>
              {showWarning && (currentUserReceiver?._id || dataAllAnnounces?.user?._id) && user?.uid !== (currentUserReceiver?._id || dataAllAnnounces?.user?._id) && (
                <div className='Chat_right_content_warning'>
                  <div className='Chat_right_content_warning_text'>
                    <strong>{t('chat.warningTitle')}</strong>
                    <span>{t('chat.warningText')}</span>
                  </div>
                  <button className='Chat_right_content_warning_close' onClick={() => setShowWarning(false)}>✕</button>
                </div>
              )}
              {
                (user?.uid!=dataAllAnnounces?.user._id || openChatClicked) ?
                  (formattedMessages && formattedMessages.sort((a, b) => new Date(b.date) - new Date(a.date)).map((msg, index) => 
                  {
                    //console.log(msg, msg.sender?.uid)
                    if(msg.sender?._id === user?.uid ){
                      return <ChatSend key={index} msg={msg.text} date_msg={timeElapsed(msg.date)} status={msg.status} url={msg.url} type={msg.type} onImageClick={setPreviewImage}/>
                    }
                    else {
                      return <ChatReceive key={index} msg={msg.text} date_msg={timeElapsed(msg.date)} url={msg.url} type={msg.type} onImageClick={setPreviewImage}/>
                    }
                  }))
                :
                (<div className='Chat_right_content_inside_item Chat_right_content_inside_item_receive'>
                    <div className='Chat_right_content_inside_item_receive_chat'>
                      <div className='Chat_right_content_inside_item_message'>
                        <span>{t('chat.cannotContactSelf')}</span>
                      </div>
                      <div className='Chat_right_content_inside_item_date'>
                        <span>{t('chat.now')}</span>
                      </div>
                    </div>
                </div>)
              }
            </div>
          </div>
          {dictateError && (
            <div className='dictate-error'>
              <FontAwesomeIcon icon={faExclamationCircle} />
              <span>{dictateError}</span>
            </div>
          )}
          <form className='Chat_right_bottom' onSubmit={e => sendMessage(e)}>
            <div className='Chat_right_bottom_1'>
              <input type="file" ref={fileInputRef} hidden accept="image/png,image/jpeg,image/jpg,application/pdf" onChange={handleFileSelect}/>
              <img className='plus' src={plus} alt='ajouter un fichier' onClick={() => fileInputRef.current?.click()} style={{ cursor: 'pointer', opacity: uploading ? 0.5 : 1 }}/>
            </div>
            <div className='Chat_right_bottom_2'>
              <textarea ref={textareaRef} name='text' placeholder={t('chat.enterMessage')}
                onKeyPress={handleKeyPress} disabled={!(openChatClicked || user?.uid !== dataAllAnnounces?.user._id)}></textarea>
              {isRecording && <span className='recording-indicator'></span>}
              {isDictating && <span className='dictating-indicator'></span>}
              <svg xmlns="http://www.w3.org/2000/svg" width="13.018" height="20.785" viewBox="0 0 13.018 20.785" onClick={() => { if (isRecording) toggleRecording(); else if (isDictating) stopDictation(); else setShowMicModal(true); }} style={{ cursor: 'pointer' }} className={isRecording ? 'recording' : isDictating ? 'dictating' : ''}>
                <g id="Groupe_344" data-name="Groupe 344" transform="translate(1 1)">
                  <rect id="Rectangle_114" data-name="Rectangle 114" width="4.677" height="13.021" rx="2.339" transform="translate(3.17)" fill={isRecording ? "#ff4444" : isDictating ? "#1572EC" : "#033e8c"} stroke={isRecording ? "#ff4444" : isDictating ? "#1572EC" : "#033e8c"} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                  <path id="Tracé_292" data-name="Tracé 292" d="M2875.391,5761.091a5.5,5.5,0,0,1-5.509,5.493h0a5.5,5.5,0,0,1-5.509-5.493" transform="translate(-2864.373 -5749.739)" fill="none" stroke={isRecording ? "#ff4444" : isDictating ? "#1572EC" : "#033e8c"} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                  <line id="Ligne_148" data-name="Ligne 148" y1="1.94" transform="translate(5.509 16.845)" fill="none" stroke={isRecording ? "#ff4444" : isDictating ? "#1572EC" : "#033e8c"} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"/>
                </g>
              </svg>
            </div>
            <div className='Chat_right_bottom_3'>
              <button type='submit' disabled={!(openChatClicked || user?.uid !== dataAllAnnounces?.user._id)}>
                <img src={envoyer} alt='envoyer'/>
              </button>
            </div>
          </form>
          {pendingMedia && (
            <div className='media-preview-overlay'>
              <div className='media-preview-box'>
                {pendingMedia.type === 'image' && (
                  <img src={pendingMedia.previewUrl} alt='preview' className='media-preview-img'/>
                )}
                {pendingMedia.type === 'audio' && (
                  <audio controls src={pendingMedia.previewUrl} className='media-preview-audio'></audio>
                )}
                {pendingMedia.type === 'document' && (
                  <div className='media-preview-document'>
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#033E8C" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                      <polyline points="14 2 14 8 20 8"/>
                      <line x1="16" y1="13" x2="8" y2="13"/>
                      <line x1="16" y1="17" x2="8" y2="17"/>
                    </svg>
                    <span>{pendingMedia.file.name}</span>
                  </div>
                )}
                <div className='media-preview-actions'>
                  <button className='media-preview-cancel' onClick={cancelPendingMedia}>{t('common.cancel')}</button>
                  <button className='media-preview-send' onClick={confirmSendMedia} disabled={uploading}>
                    <img src={envoyer} alt='envoyer'/>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        :
        selectedNotif ? (
        <div className={`Chat_right ${mobileChatOpen ? 'Chat_right--mobile-open' : ''}`}>
          <div className='Chat_right_top'>
            <button className='chat-mobile-back' onClick={() => { setSelectedNotif(null); setMobileChatOpen(false); }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>
            <img src={grouping_admin} alt='Grouping' className='chat_right_top_img'/>
            <div className='Chat_right_top_name'>
              <h2>{t('chat.administrator')}</h2>
              <h3>{selectedNotif.title}</h3>
            </div>
          </div>
          <div className='Chat_right_content'>
            <div className='Chat_right_content_inside'>
              <div className='Chat_right_content_inside_item Chat_right_content_inside_item_receive'>
                <div className='Chat_right_content_inside_item_receive_chat'>
                  <div className='Chat_right_content_inside_item_message Chat_right_content_notif_message'>
                    <strong>{selectedNotif.title}</strong>
                    <span>{selectedNotif.body}</span>
                  </div>
                  <div className='Chat_right_content_inside_item_date'>
                    <span>{timeElapsed(selectedNotif.date)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        ) : (
        <div className='Chat_right_in'>
          <div>{t('chat.clickConversation')}</div>
        </div>
        )
      }
      {showMicModal && (
        <div className="mic-modal-overlay" onClick={() => setShowMicModal(false)}>
          <div className="mic-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{t('chat.micModalTitle')}</h3>
            <button className="mic-modal-btn mic-modal-btn-audio" onClick={handleRecordAudio}>
              <FontAwesomeIcon icon={faMicrophone} /> {t('chat.recordAudio')}
            </button>
            {speechSupported && (
              <button className="mic-modal-btn mic-modal-btn-dictate" onClick={handleDictate}>
                <FontAwesomeIcon icon={faKeyboard} /> {t('chat.dictateMessage')}
              </button>
            )}
          </div>
        </div>
      )}
      {previewImage && (
        <div className='image-preview-modal' onClick={() => setPreviewImage(null)}>
          <div className='image-preview-modal_content' onClick={(e) => e.stopPropagation()}>
            <button className='image-preview-modal_close' onClick={() => setPreviewImage(null)}>✕</button>
            <img src={previewImage} alt='preview'/>
          </div>
        </div>
      )}
    </div>
    </>
  )
}

export default Chat;