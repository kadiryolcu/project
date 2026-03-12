# Backend .NET 8 WebAPI için Dockerfile
# Multi-stage build ile optimize edilmiş imaj oluşturur
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80
EXPOSE 443

# Build stage - uygulama derlenir
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# .csproj dosyasını kopyala ve restore et
COPY ["WebAPI.csproj", "./"]
RUN dotnet restore "WebAPI.csproj"

# Tüm kaynak kodunu kopyala ve publish et
COPY . .
RUN dotnet publish "WebAPI.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Final stage - publish edilmiş uygulamayı kopyala
FROM base AS final
WORKDIR /app
COPY --from=build /app/publish .

# Health check için curl ekle (test amaçlı)
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

# Health check endpoint'i oluştur
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:80/health || exit 1

# Uygulamayı başlat
ENTRYPOINT ["dotnet", "WebAPI.dll"]
