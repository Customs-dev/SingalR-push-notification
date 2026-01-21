using SignalRPushNotificationServer.Hubs;
using SignalRPushNotificationServer.Models;
using Microsoft.AspNetCore.SignalR;

var builder = WebApplication.CreateBuilder(args);

// Přidání SignalR služeb
builder.Services.AddSignalR();

// Přidání CORS pro povolení připojení z různých zdrojů
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(corsBuilder =>
    {
        corsBuilder.SetIsOriginAllowed(origin => true) // Povolí všechny origin v development režimu
               .AllowAnyHeader()
               .AllowAnyMethod()
               .AllowCredentials();
    });
});

// Povolení statických souborů
builder.Services.AddControllers();

var app = builder.Build();

// Povolení statických souborů (HTML, CSS, JS)
app.UseDefaultFiles();
app.UseStaticFiles();

app.UseCors();

app.UseRouting();

// Mapování SignalR hubu
app.MapHub<NotificationHub>("/notificationHub");

// API endpoint pro odeslání notifikace (např. z admin panelu)
app.MapPost("/api/send-notification", async (NotificationMessage notification, IHubContext<NotificationHub> hubContext) =>
{
    if (string.IsNullOrEmpty(notification.ConnectionId))
    {
        // Odeslání notifikace všem
        await hubContext.Clients.All.SendAsync("ReceiveNotification", 
            notification.Title, 
            notification.Message, 
            DateTime.Now.ToString("HH:mm:ss"));
    }
    else
    {
        // Odeslání notifikace konkrétnímu klientovi
        await hubContext.Clients.Client(notification.ConnectionId)
            .SendAsync("ReceiveNotification", 
                notification.Title, 
                notification.Message, 
                DateTime.Now.ToString("HH:mm:ss"));
    }
    
    return Results.Ok(new { success = true, message = "Notifikace odeslána" });
});

app.MapControllers();

app.Run();
