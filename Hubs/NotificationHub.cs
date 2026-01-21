using Microsoft.AspNetCore.SignalR;

namespace SignalRPushNotificationServer.Hubs
{
    public class NotificationHub : Hub
    {
        // Metoda volaná klienty při připojení
        public override async Task OnConnectedAsync()
        {
            await Clients.Caller.SendAsync("Connected", Context.ConnectionId);
            await base.OnConnectedAsync();
        }

        // Metoda volaná klienty při odpojení
        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            await base.OnDisconnectedAsync(exception);
        }

        // Metoda pro odeslání notifikace všem klientům
        public async Task SendNotificationToAll(string title, string message)
        {
            await Clients.All.SendAsync("ReceiveNotification", title, message, DateTime.Now.ToString("HH:mm:ss"));
        }

        // Metoda pro odeslání notifikace konkrétnímu klientovi
        public async Task SendNotificationToUser(string connectionId, string title, string message)
        {
            await Clients.Client(connectionId).SendAsync("ReceiveNotification", title, message, DateTime.Now.ToString("HH:mm:ss"));
        }
    }
}
