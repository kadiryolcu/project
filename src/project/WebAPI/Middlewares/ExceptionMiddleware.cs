using System.Net;
using System.Text.Json;

namespace WebAPI.Middlewares;

// Global exception middleware - tüm uygulamadaki hataları yakalar ve loglar
public class ExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _logger;

    public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            // Hata log'u oluştur
            _logger.LogError(ex, "Beklenmeyen bir hata oluştu: {Message}", ex.Message);
            
            // Hata response'u oluştur
            await HandleExceptionAsync(context, ex);
        }
    }

    private static Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;

        var response = new
        {
            StatusCode = context.Response.StatusCode,
            Message = "Sunucu tarafında bir hata oluştu. Lütfen daha sonra tekrar deneyin.",
            DetailedMessage = exception.Message,
            StackTrace = exception.StackTrace
        };

        var jsonResponse = JsonSerializer.Serialize(response, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });

        return context.Response.WriteAsync(jsonResponse);
    }
}
