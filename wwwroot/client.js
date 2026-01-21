// Připojení k SignalR hubu
const connection = new signalR.HubConnectionBuilder()
    .withUrl("/notificationHub")
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build();

// Elementy DOM
const statusIndicator = document.getElementById('statusIndicator');
const connectionStatus = document.getElementById('connectionStatus');
const connectionIdSpan = document.getElementById('connectionId');
const browserStateSpan = document.getElementById('browserState');
const notificationsList = document.getElementById('notificationsList');
const permissionStatusSpan = document.getElementById('permissionStatus');
const requestPermissionBtn = document.getElementById('requestPermissionBtn');
const testNotificationBtn = document.getElementById('testNotificationBtn');
const popupNotification = document.getElementById('popupNotification');
const popupTitle = document.getElementById('popupTitle');
const popupMessage = document.getElementById('popupMessage');
const popupTime = document.getElementById('popupTime');
const popupClose = document.getElementById('popupClose');

let currentConnectionId = null;

// Zobrazení stavu povolení notifikací
function updatePermissionStatus() {
    if (!("Notification" in window)) {
        permissionStatusSpan.textContent = "Nepodporováno v tomto prohlížeči";
        permissionStatusSpan.style.color = "#dc3545";
        requestPermissionBtn.disabled = true;
    } else {
        const permission = Notification.permission;
        permissionStatusSpan.textContent = permission === "granted" ? "✅ Povoleno" : 
                                           permission === "denied" ? "❌ Zamítnuto" : "⚠️ Nevyžádáno";
        permissionStatusSpan.style.color = permission === "granted" ? "#28a745" : 
                                          permission === "denied" ? "#dc3545" : "#ffc107";
        
        if (permission === "granted") {
            requestPermissionBtn.disabled = true;
            requestPermissionBtn.textContent = "✅ Povoleno";
        }
    }
}

// Žádost o povolení notifikací
requestPermissionBtn.addEventListener('click', async () => {
    if (!("Notification" in window)) {
        alert("Tento prohlížeč nepodporuje desktop notifikace!");
        return;
    }

    try {
        const permission = await Notification.requestPermission();
        updatePermissionStatus();
        
        if (permission === "granted") {
            showNotification("Povoleno! 🎉", "Systémové notifikace byly úspěšně povoleny.", new Date().toLocaleTimeString());
        }
    } catch (error) {
        console.error("Chyba při žádosti o povolení:", error);
    }
});

// Zobrazení popup notifikace (Always on Top v rámci prohlížeče)
function showPopupNotification(title, message, time) {
    popupTitle.textContent = title;
    popupMessage.textContent = message;
    popupTime.textContent = time;
    
    popupNotification.classList.remove('hidden');
    
    // Automatické zavření po 10 sekundách
    setTimeout(() => {
        popupNotification.classList.add('hidden');
    }, 10000);
}

// Zavření popup notifikace
popupClose.addEventListener('click', () => {
    popupNotification.classList.add('hidden');
});

// Zobrazení systémové notifikace (Windows)
function showSystemNotification(title, message, time) {
    if (Notification.permission === "granted") {
        const notification = new Notification(title, {
            body: `${message}\n⏰ ${time}`,
            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="%23667eea"/><text x="50" y="65" font-size="50" text-anchor="middle" fill="white">🔔</text></svg>',
            badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="%23667eea"/></svg>',
            requireInteraction: false, // Zůstane zobrazená, dokud ji uživatel neodmítne
            tag: 'signalr-notification',
            silent: false
        });

        notification.onclick = () => {
            window.focus();
            notification.close();
        };
    }
}

// Zobrazení notifikace (kombinace popup + systémová)
function showNotification(title, message, time) {
    // 1. Popup notifikace v prohlížeči (vždy)
    showPopupNotification(title, message, time);
    
    // 2. Systémová Windows notifikace (pokud je povolena)
    showSystemNotification(title, message, time);
    
    // 3. Přehrání zvuku (volitelné)
    playNotificationSound();
    
    // 4. Přidání do seznamu
    addNotificationToList(title, message, time);
}

// Přehrání zvuku notifikace
function playNotificationSound() {
    // Jednoduchý beep pomocí Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
        console.log("Nepodařilo se přehrát zvuk notifikace");
    }
}

// Přidání notifikace do seznamu
function addNotificationToList(title, message, time) {
    const notificationItem = document.createElement('div');
    notificationItem.className = 'notification-item';
    notificationItem.innerHTML = `
        <h4>${title}</h4>
        <p>${message}</p>
        <small>⏰ ${time}</small>
    `;
    
    notificationsList.insertBefore(notificationItem, notificationsList.firstChild);
    
    // Omezit počet zobrazených notifikací na 50
    while (notificationsList.children.length > 50) {
        notificationsList.removeChild(notificationsList.lastChild);
    }
}

// Obsluha příchozí notifikace ze SignalR
connection.on("ReceiveNotification", (title, message, time) => {
    console.log("Přijata notifikace:", title, message, time);
    showNotification(title, message, time);
});

// Obsluha připojení
connection.on("Connected", (connectionId) => {
    currentConnectionId = connectionId;
    connectionIdSpan.textContent = connectionId;
    console.log("Připojeno s ID:", connectionId);
});

// Sledování reconnect
connection.onreconnecting(() => {
    statusIndicator.classList.remove('connected');
    connectionStatus.textContent = "Reconnecting...";
});

connection.onreconnected(() => {
    statusIndicator.classList.add('connected');
    connectionStatus.textContent = "Připojeno";
});

// Sledování odpojení
connection.onclose(() => {
    statusIndicator.classList.remove('connected');
    connectionStatus.textContent = "Odpojeno";
    connectionIdSpan.textContent = "-";
});

// Spuštění připojení
async function startConnection() {
    try {
        await connection.start();
        statusIndicator.classList.add('connected');
        connectionStatus.textContent = "Připojeno";
        console.log("SignalR připojeno");
    } catch (err) {
        console.error("Chyba při připojování:", err);
        setTimeout(startConnection, 5000);
    }
}

// Sledování stavu okna (aktivní/neaktivní)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        browserStateSpan.textContent = "Na pozadí";
        browserStateSpan.style.color = "#ffc107";
    } else {
        browserStateSpan.textContent = "Aktivní";
        browserStateSpan.style.color = "#28a745";
    }
});

// Test lokální notifikace
testNotificationBtn.addEventListener('click', () => {
    const now = new Date().toLocaleTimeString();
    showNotification(
        "🧪 Testovací notifikace",
        "Toto je testovací notifikace pro ověření funkcionality Always-on-Top!",
        now
    );
});

// Inicializace při načtení stránky
document.addEventListener('DOMContentLoaded', () => {
    updatePermissionStatus();
    startConnection();
});

// Požádat o focus, pokud přijde notifikace na pozadí
window.addEventListener('blur', () => {
    // Okno ztratilo focus
});

window.addEventListener('focus', () => {
    // Okno získalo focus
});
