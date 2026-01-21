namespace SignalRPushNotificationServer.Models
{
    public class NotificationMessage
    {
        public string Title { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string? ConnectionId { get; set; }
    }
}
