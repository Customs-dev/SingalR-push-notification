# SignalR Push Notification Demo

Tento projekt demonstruje použití **SignalR** pro odesílání real-time push notifikací ze serveru na klienta s podporou **"Always on Top"** funkcionalitou pomocí Windows systémových notifikací.

## 🎯 Funkce

- ✅ Real-time komunikace pomocí SignalR
- ✅ Systémové notifikace Windows (Always on Top)
- ✅ Popup notifikace v prohlížeči
- ✅ Zvuková notifikace
- ✅ Admin panel pro odesílání notifikací
- ✅ Automatické reconnect při výpadku spojení
- ✅ Podpora více klientů současně

## 🚀 Spuštění projektu

### Požadavky
- .NET 8.0 nebo vyšší
- Moderní webový prohlížeč (Chrome, Edge, Firefox)

### Kroky

1. **Spuštění serveru:**
```bash
dotnet run
```

Server se spustí na:
- HTTP: `http://localhost:5000`
- HTTPS: `https://localhost:5001`

2. **Otevření klientské aplikace:**
   - Otevřete v prohlížeči: `http://localhost:5000/index.html`
   - Povolte systémové notifikace kliknutím na tlačítko "Povolit notifikace"

3. **Otevření admin panelu:**
   - Otevřete v jiné záložce: `http://localhost:5000/admin.html`
   - Vyplňte titulek a zprávu
   - Klikněte na "Odeslat notifikaci"

## 📋 Jak to funguje

### Always on Top Notifikace

Projekt používá **kombinaci dvou přístupů** pro dosažení "Always on Top" funkcionality:

1. **Windows Notification API** (Systémové notifikace)
   - Zobrazují se nad všemi okny Windows
   - Zůstávají viditelné i když pracujete v jiných aplikacích (Word, Excel, atd.)
   - Vyžadují povolení od uživatele

2. **Popup notifikace v prohlížeči**
   - Zobrazují se v pravém horním rohu okna prohlížeče
   - Fungují s vysokým z-indexem
   - Automaticky zmizí po 10 sekundách

3. **Zvuková notifikace**
   - Přehraje zvukový signál při přijetí notifikace

### Architektura

```
┌─────────────┐         SignalR          ┌─────────────┐
│   Server    │ ◄────────────────────► │   Klient 1  │
│  (ASP.NET)  │                          │  (Browser)  │
│             │                          └─────────────┘
│   Hub       │         SignalR          ┌─────────────┐
│             │ ◄────────────────────► │   Klient 2  │
└─────────────┘                          │  (Browser)  │
      ▲                                   └─────────────┘
      │
      │ HTTP POST
      │
┌─────────────┐
│Admin Panel  │
│  (Browser)  │
└─────────────┘
```

## 🧪 Testování

1. Otevřete klienta (`index.html`)
2. Povolte systémové notifikace
3. Minimalizujte okno prohlížeče nebo přepněte do jiné aplikace (např. Word)
4. V admin panelu odešlete notifikaci
5. ✨ Zobrazí se systémová Windows notifikace nad všemi okny!

## 📁 Struktura projektu

```
SingalR-push-notification/
├── Hubs/
│   └── NotificationHub.cs        # SignalR Hub pro notifikace
├── Models/
│   └── NotificationMessage.cs    # Model pro notifikační zprávy
├── wwwroot/
│   ├── index.html               # Klientská aplikace
│   ├── admin.html               # Admin panel
│   ├── client.js                # JavaScript logika klienta
│   └── styles.css               # CSS styly
├── Program.cs                   # Konfigurace serveru
└── SignalRPushNotificationServer.csproj
```

## 🔧 Konfigurace

V souboru `Program.cs` můžete upravit:
- CORS policy pro povolení různých origin
- Port serveru
- SignalR konfigurace

## 💡 Tipy

- **Pro nejlepší výsledky** povolte systémové notifikace v prohlížeči
- **Testování**: Otevřete klienta v jedné záložce a admin panel v druhé
- **Více klientů**: Můžete otevřít více oken s klientem pro testování broadcast notifikací
- **Connection ID**: Každý klient má unikátní Connection ID zobrazené v klientské aplikaci

## 🌟 Hlavní výhody

- **Real-time**: Notifikace se doručují okamžitě
- **Always on Top**: Systémové notifikace Windows se zobrazí nad všemi okny
- **Škálovatelné**: Podporuje libovolný počet připojených klientů
- **Spolehlivé**: Automatické reconnect při výpadku spojení
- **User-friendly**: Moderní UI s animacemi a vizuálním feedbackem

## 📱 Podpora prohlížečů

- ✅ Google Chrome
- ✅ Microsoft Edge
- ✅ Mozilla Firefox
- ✅ Opera
- ⚠️ Safari (omezená podpora Notification API)

## 🎨 Přizpůsobení

Můžete snadno přizpůsobit:
- **Styly**: Upravte `styles.css`
- **Dobu zobrazení**: V `client.js` změňte timeout pro popup
- **Zvuk**: V `client.js` upravte `playNotificationSound()`
- **Šablony**: V `admin.html` přidejte vlastní rychlé šablony

---

🚀 **Užijte si real-time notifikace!**
