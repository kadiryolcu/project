# Kurumsal .NET 8 WebAPI Docker Kurulumu

Bu proje, tam entegre bir kurumsal .NET 8 WebAPI sistemini Docker ile çalıştırmak için gerekli tüm dosyaları içerir.

## 🏗️ Sistem Mimarisi

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   MSSQL       │    │   Keycloak     │    │ Elasticsearch   │    │   Kibana       │
│   (Database)   │◄──►│ (Auth Server)  │◄──►│ (Log Storage)  │◄──►│ (Log Viewer)   │
│   Port: 1433  │    │   Port: 8080   │    │   Port: 9200   │    │   Port: 5601   │
└─────────────────┘    └─────────────────┘    └─────────────────┘    └─────────────────┘
         │                      │                      │                      │
         └──────────────────────┴──────────────────────┴──────────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │  .NET 8 WebAPI │
                       │   Port: 5278   │
                       └─────────────────┘
```

## 🚀 Hızlı Başlangıç

### 1. Gereksinimler
- Docker Desktop
- Docker Compose
- Git

### 2. Servisleri Başlatma
```bash
# Proje dizinine git
cd project

# Tüm servisleri başlat
docker-compose up -d

# Servislerin durumunu kontrol et
docker-compose ps

# Logları izle
docker-compose logs -f
```

### 3. Servislerin Erişim Bilgileri

| Servis | URL | Kullanıcı | Şifre |
|--------|-----|-----------|---------|
| **Backend API** | http://localhost:5278 | - | - |
| **Swagger UI** | http://localhost:5278/swagger | - | - |
| **MSSQL** | localhost,1433 | sa | CorporateApp123! |
| **Keycloak Admin** | http://localhost:8080/admin | admin | admin123 |
| **Keycloak Realm** | http://localhost:8080/realms/corporate-app | - | - |
| **Elasticsearch** | http://localhost:9200 | - | - |
| **Kibana** | http://localhost:5601 | - | - |

## 🔐 Keycloak Test Kullanıcıları

| Rol | E-posta | Şifre |
|-----|----------|--------|
| Admin | admin@corporate.com | Admin123! |
| Manager | manager@corporate.com | Manager123! |
| User | user@corporate.com | User123! |

## 📊 API Test

### 1. Swagger Arayüzü
1. http://localhost:5278/swagger adresini aç
2. Sağ üst köşedeki "Authorize" butonuna tıkla
3. Keycloak login ekranında test kullanıcı bilgilerini gir
4. JWT token alındıktan sonra API'yi test et

### 2. Manuel Test (curl)
```bash
# Login ol ve JWT token al
curl -X POST "http://localhost:8080/realms/corporate-app/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin@corporate.com&password=Admin123!&grant_type=password&client_id=corporate-app-backend"

# Kitap ekleme (JWT token ile)
curl -X POST "http://localhost:5278/api/v1/books" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Book","author":"Test Author","isbn":"1234567890","publishYear":2023,"description":"Test description"}'

# Kitapları listele
curl -X GET "http://localhost:5278/api/v1/books" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🔧 Konfigürasyon

### Environment Variables
- `ConnectionStrings__DefaultConnection`: MSSQL bağlantı string'i
- `ElasticSearchConfig__ConnectionString`: Elasticsearch URL'i
- `Keycloak__Authority`: Keycloak realm URL'i
- `Keycloak__ClientId`: Backend client ID'si
- `Keycloak__Audience`: JWT audience

### Docker Network
Tüm servisler `corporate-network` adında özel bir network üzerinde çalışır. Bu sayede servisler birbiriyle container adı üzerinden iletişim kurabilir.

## 📝 Loglama

### Elasticsearch
- Index formatı: `corporate-app-logs-YYYY-MM`
- Template: `corporate-app-logs-template`
- Shards: 2, Replicas: 1

### Kibana
1. http://localhost:5601 adresini aç
2. "Stack Management" → "Index Patterns"
3. `corporate-app-logs-*` pattern'ı oluştur
4. "Discover" sekmesinden logları görüntüle

## 🛠️ Geliştirme

### Backend'i Güncelleme
```bash
# Backend'i yeniden build et
docker-compose up --build backend

# Sadece backend'i yeniden başlat
docker-compose restart backend
```

### Servisleri Durdurma
```bash
# Tüm servisleri durdur
docker-compose down

# Servisleri ve volume'ları temizle
docker-compose down -v
```

## 🔍 Troubleshooting

### Servis Başlamıyor
```bash
# Servis loglarını kontrol et
docker-compose logs mssql
docker-compose logs elasticsearch
docker-compose logs keycloak
docker-compose logs backend
```

### Port Çakışmaları
Eğer portlar meşgulse, `docker-compose.yml` dosyasında port mapping'leri değiştir:
```yaml
ports:
  - "5279:80"  # 5278 yerine 5279 kullan
```

### Veritabanı Bağlantı Hatası
1. MSSQL servisinin çalıştığını kontrol et: `docker-compose logs mssql`
2. Connection string'i doğrula
3. Veritabanının oluşturulduğundan emin ol

### Keycloak Hataları
1. Keycloak admin paneline eriş: http://localhost:8080/admin
2. Realm'in oluşturulduğunu kontrol et
3. Client configuration'ı doğrula

## 📁 Proje Yapısı

```
project/
├── docker-compose.yml              # Tüm servislerin konfigürasyonu
├── README-Docker.md              # Bu dosya
├── keycloak-setup/              # Keycloak kurulum dosyaları
│   ├── import-realm.json       # Realm import dosyası
│   └── setup-keycloak.sh      # Otomatik kurulum script'i
└── src/project/
    ├── WebAPI/
    │   ├── Dockerfile           # Backend Docker imajı
    │   ├── HealthController.cs # Health check endpoint'i
    │   └── appsettings.Docker.json # Docker için konfigürasyon
    └── ... (diğer katmanlar)
```

## 🎯 Sonraki Adımlar

1. **Frontend Entegrasyonu**: React/TypeScript frontend'i ekle
2. **CI/CD Pipeline**: GitHub Actions veya Jenkins ile otomatik deployment
3. **Monitoring**: Prometheus + Grafana ile metrik takibi
4. **Security**: HTTPS, rate limiting, input validation
5. **Testing**: Unit, integration ve end-to-end testler

## 📞 Destek

Sorularınız için:
- Proje dokümantasyonu
- Swagger UI
- Servis logları
- GitHub Issues
