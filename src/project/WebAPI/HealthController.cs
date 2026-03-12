using Microsoft.AspNetCore.Mvc;

namespace WebAPI.Controllers;

// Health Check Controller - Docker health check'i için
// Servislerin çalışıp çalışmadığını kontrol eder
[ApiController]
[Route("health")]
public class HealthController : ControllerBase
{
    // Basit health check endpoint'i
    // Docker health check'i ve load balancer'lar için kullanılır
    [HttpGet]
    public IActionResult Get()
    {
        return Ok(new
        {
            Status = "Healthy",
            Timestamp = DateTime.UtcNow,
            Service = "CorporateApp API",
            Version = "1.0.0"
        });
    }
}
