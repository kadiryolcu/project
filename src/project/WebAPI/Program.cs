// Program.cs - Kurumsal .NET 8 WebAPI uygulamasının başlangıç noktası
// Tüm servisleri konfigüre eder ve middleware'leri tanımlar
using Application;
using Infrastructure;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using NArchitecture.Core.CrossCuttingConcerns.Exception.WebApi.Extensions;
using NArchitecture.Core.CrossCuttingConcerns.Logging.Configurations;
using NArchitecture.Core.ElasticSearch.Models;
using NArchitecture.Core.Localization.WebApi;
using NArchitecture.Core.Mailing;
using NArchitecture.Core.Persistence.WebApi;
using NArchitecture.Core.Security.Encryption;
using NArchitecture.Core.Security.JWT;
using NArchitecture.Core.Security.WebApi.Swagger.Extensions;
using Persistence;
using Serilog;
using Swashbuckle.AspNetCore.SwaggerUI;
using System.Reflection;
using WebAPI;
using WebAPI.Middlewares;
using Microsoft.AspNetCore.Mvc;
using FluentValidation;
using Serilog.Sinks.Elasticsearch;

// WebApplicationBuilder oluşturma - uygulama yapılandırması
WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

// Serilog konfigürasyonu - Elasticsearch ile merkezi loglama sistemi
builder.Host.UseSerilog((context, configuration) =>
    configuration.ReadFrom.Configuration(context.Configuration)
        .Enrich.FromLogContext()
        .Enrich.WithEnvironmentName()
        .Enrich.WithProcessId()
        .Enrich.WithProcessName()
        .WriteTo.Elasticsearch(
            new ElasticsearchSinkOptions(new Uri(builder.Configuration["ElasticSearchConfig:ConnectionString"]!))
            {
                IndexFormat = $"corporate-app-logs-{DateTime.UtcNow:yyyy-MM}",
                AutoRegisterTemplateVersion = AutoRegisterTemplateVersion.ESv7,
                TemplateName = "corporate-app-logs-template",
                NumberOfShards = 2,
                NumberOfReplicas = 1
            }
        )
        .WriteTo.Console()
);

// Controller servislerini ekleme
builder.Services.AddControllers();

// FluentValidation konfigürasyonu - otomatik validasyon
builder.Services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());

// AutoMapper konfigürasyonu - entity-DTO mapping
builder.Services.AddAutoMapper(Assembly.GetExecutingAssembly());

// API Versioning konfigürasyonu - versiyonlu API desteği
builder.Services.AddApiVersioning(options =>
{
    options.DefaultApiVersion = new ApiVersion(1, 0);
    options.AssumeDefaultVersionWhenUnspecified = true;
});

builder.Services.AddVersionedApiExplorer(options =>
{
    options.GroupNameFormat = "'v'VVV";
    options.SubstituteApiVersionInUrl = true;
});

// Uygulama servislerini kaydetme - Business logic katmanı
builder.Services.AddApplicationServices(
    mailSettings: builder.Configuration.GetSection("MailSettings").Get<MailSettings>()
        ?? throw new InvalidOperationException("MailSettings section cannot found in configuration."),
    fileLogConfiguration: builder
        .Configuration.GetSection("SeriLogConfigurations:FileLogConfiguration")
        .Get<FileLogConfiguration>()
        ?? throw new InvalidOperationException("FileLogConfiguration section cannot be in configuration."),
    elasticSearchConfig: builder.Configuration.GetSection("ElasticSearchConfig").Get<ElasticSearchConfig>()
        ?? throw new InvalidOperationException("ElasticSearchConfig section cannot be found in configuration."),
    tokenOptions: builder.Configuration.GetSection("TokenOptions").Get<TokenOptions>()
        ?? throw new InvalidOperationException("TokenOptions section cannot be found in configuration.")
);

// Persistence servislerini ekleme - veritabanı işlemleri
builder.Services.AddPersistenceServices(builder.Configuration);
builder.Services.AddInfrastructureServices();
builder.Services.AddHttpContextAccessor();

// Keycloak JWT Authentication konfigürasyonu - güvenli kimlik doğrulama
const string keycloakConfigurationSection = "Keycloak";
var keycloakSettings = builder.Configuration.GetSection(keycloakConfigurationSection);
builder
    .Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = keycloakSettings["Authority"];
        options.Audience = keycloakSettings["Audience"];
        options.RequireHttpsMetadata = Convert.ToBoolean(keycloakSettings["RequireHttpsMetadata"] ?? "true");
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true
        };
    });

// Distributed cache ekleme - performans için
builder.Services.AddDistributedMemoryCache();

// API explorer ekleme
builder.Services.AddEndpointsApiExplorer();

// CORS politikası - cross-origin istekleri için
builder.Services.AddCors(opt =>
    opt.AddDefaultPolicy(p =>
    {
        p.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader();
    })
);

// Swagger/OpenAPI konfigürasyonu - API dökümantasyonu
builder.Services.AddSwaggerGen(opt =>
{
    opt.AddSecurityDefinition(
        name: "Bearer",
        securityScheme: new OpenApiSecurityScheme
        {
            Name = "Authorization",
            Type = SecuritySchemeType.Http,
            Scheme = "Bearer",
            BearerFormat = "JWT",
            In = ParameterLocation.Header,
            Description =
                "JWT Authorization header using the Bearer scheme. Example: \"Authorization: Bearer YOUR_TOKEN\". \r\n\r\n"
                + "Enter your token in the text input below."
        }
    );
    opt.OperationFilter<BearerSecurityRequirementOperationFilter>();
});

// Web uygulamasını oluşturma
WebApplication app = builder.Build();

// Global Exception Middleware - merkezi hata yönetimi
app.UseMiddleware<ExceptionMiddleware>();

// Development ortamında Swagger UI
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(opt =>
    {
        opt.DocExpansion(DocExpansion.None);
        opt.SwaggerEndpoint("/swagger/v1/swagger.json", "CorporateApp API v1");
    });
}

// Production ortamında özel exception middleware
if (app.Environment.IsProduction())
    app.ConfigureCustomExceptionMiddleware();

// Veritabanı migration'larını otomatik uygulama
app.UseDbMigrationApplier();

// Authentication ve Authorization middleware'leri
app.UseAuthentication();
app.UseAuthorization();

// Controller endpoint'lerini haritalama
app.MapControllers();

// WebAPI konfigürasyonu - CORS ayarları
const string webApiConfigurationSection = "WebAPIConfiguration";
WebApiConfiguration webApiConfiguration =
    app.Configuration.GetSection(webApiConfigurationSection).Get<WebApiConfiguration>()
    ?? throw new InvalidOperationException($"\"{webApiConfigurationSection}\" section cannot found in configuration.");
app.UseCors(opt => opt.WithOrigins(webApiConfiguration.AllowedOrigins).AllowAnyHeader().AllowAnyMethod().AllowCredentials());

// Response localization
app.UseResponseLocalization();

// Uygulamayı başlatma
app.Run();
