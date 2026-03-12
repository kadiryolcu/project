# 📚 Kurumsal Full-Stack Uygulama Dokümantasyonu

## 📋 İçindekiler

1. [Proje Genel Bakış ve Hedefler](#proje-genel-bakış)
2. [Backend Mimarisi](#backend-mimarisi)
3. [Frontend Mimarisi](#frontend-mimarisi)
4. [Docker ve DevOps](#docker-ve-devops)
5. [Entegrasyon ve Test](#entegrasyon-ve-test)
6. [Kod Standartları ve Best Practices](#kod-standartları)

---

## 🎯 Proje Genel Bakış ve Hedefler {#proje-genel-bakış}

### 📖 Proje Tanımı
Bu proje, modern kurumsal ihtiyaçları karşılamak üzere tasarlanmış tam entegre bir full-stack uygulamasıdır. .NET 8 WebAPI backend, React TypeScript frontend ve Keycloak kimlik doğrulama sistemi ile geliştirilmiştir.

### 🏗️ Teknoloji Yığını
- **Backend**: .NET 8 Web API, Entity Framework Core, MediatR, FluentValidation
- **Frontend**: React 18+, TypeScript, React Query, TailwindCSS, Keycloak-js
- **Veritabanı**: Microsoft SQL Server 2022
- **Authentication**: Keycloak 23.0.0 (OpenID Connect)
- **Logging**: Serilog + Elasticsearch
- **Containerization**: Docker + Docker Compose
- **Monitoring**: Kibana + Elasticsearch

### 🎯 Kurumsal Hedefler
- **Güvenlik**: Keycloak ile merkezi kimlik yönetimi
- **Ölçeklenebilirlik**: Microservice mimarisi desteği
- **Bakım**: Merkezi loglama ve monitoring
- **Test Edilebilirlik**: Swagger/OpenAPI dokümantasyonu
- **Veri Tutarlılığı**: Entity Framework ile transaction yönetimi

---

## 🏗️ Backend Mimarisi {#backend-mimarisi}

### 📁 Domain Katmanı
Domain katmanı, iş kurallarını ve business logic'in temelini içerir.

#### 📄 Dosya Yapısı
```
src/project/Domain/
├── Entities/
│   ├── User.cs              # Kullanıcı varlığı
│   ├── Book.cs              # Kitap varlığı
│   └── OperationClaim.cs    # Operasyon yetkisi varlığı
├── Enums/
│   └── UserStatus.cs         # Kullanıcı durumları
└── Rules/
    └── UserBusinessRules.cs  # Kullanıcı iş kuralları
```

#### 🔍 Entity Örnekleri

**User.cs - Kullanıcı Varlığı**
```csharp
// User.cs - Kullanıcı varlığı ve temel business kuralları
public class User : BaseEntity<Guid>
{
    // Kullanıcının temel bilgileri
    public string FirstName { get; set; }
    public string LastName { get; set; }
    public string Email { get; set; }
    public string PasswordHash { get; set; }
    public DateTime? BirthDate { get; set; }
    
    // Kullanıcı durumunu takip etmek için
    public UserStatus Status { get; set; }
    
    // Refresh token güvenliği için
    public string? RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiryDate { get; set; }
    
    // Timestamp'ler için
    public DateTime CreatedDate { get; set; }
    public DateTime? UpdatedDate { get; set; }
}
```

**Book.cs - Kitap Varlığı**
```csharp
// Book.cs - Kitap varlığı
public class Book : BaseEntity<Guid>
{
    public string Title { get; set; }           // Kitap başlığı
    public string Author { get; set; }           // Yazar adı
    public string ISBN { get; set; }             // Uluslararası standart kitap numarası
    public int PublicationYear { get; set; }     // Yayın yılı
    public string? Description { get; set; }       // Kitap açıklaması
    public int PageCount { get; set; }           // Sayfa sayısı
    public string? Publisher { get; set; }         // Yayınevi
    public decimal Price { get; set; }             // Fiyat
    public bool IsActive { get; set; }            // Aktif/pasif durumu
}
```

### 📋 Application Katmanı
Application katmanı, CQRS patern'i ile command ve query'leri yönetir.

#### 📄 Dosya Yapısı
```
src/project/Application/
├── Features/
│   ├── Users/
│   │   ├── Commands/
│   │   │   ├── CreateUserCommand.cs
│   │   │   ├── UpdateUserCommand.cs
│   │   │   └── DeleteUserCommand.cs
│   │   ├── Queries/
│   │   │   ├── GetByIdUserQuery.cs
│   │   │   └── GetListUserQuery.cs
│   │   └── Handlers/
│   │       ├── CreateUserCommandHandler.cs
│   │       ├── UpdateUserCommandHandler.cs
│   │       └── GetByIdUserQueryHandler.cs
│   └── Books/
│       ├── Commands/CreateBookCommand.cs
│       └── Queries/GetListBookQuery.cs
├── Services/
│   ├── IAuthService.cs
│   └── IUserService.cs
├── DTOs/
│   ├── CreateUserDto.cs
│   └── UpdateBookDto.cs
└── Validators/
    └── CreateUserValidator.cs
```

#### ⚡ CQRS Implementation

**Command Örneği - CreateUserCommand**
```csharp
// CreateUserCommand.cs - Yeni kullanıcı oluşturma komutu
public class CreateUserCommand : IRequest<CreatedUserResponse>
{
    // Kullanıcı temel bilgileri
    public string FirstName { get; set; }
    public string LastName { get; set; }
    public string Email { get; set; }
    public string Password { get; set; }
    public DateTime? BirthDate { get; set; }
    
    // Validasyon için
    public class CreateUserCommandValidator : AbstractValidator<CreateUserCommand>
    {
        public CreateUserCommandValidator()
        {
            RuleFor(x => x.FirstName)
                .NotEmpty().WithMessage("Ad alanı zorunludur")
                .MaximumLength(50).WithMessage("Ad 50 karakterden fazla olamaz");
                
            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("E-posta zorunludur")
                .EmailAddress().WithMessage("Geçerli bir e-posta adresi giriniz");
                
            RuleFor(x => x.Password)
                .NotEmpty().WithMessage("Şifre zorunludur")
                .MinimumLength(8).WithMessage("Şifre en az 8 karakter olmalıdır");
        }
    }
}
```

**Handler Örneği - CreateUserCommandHandler**
```csharp
// CreateUserCommandHandler.cs - Kullanıcı oluşturma işleyicisi
public class CreateUserCommandHandler : IRequestHandler<CreateUserCommand, CreatedUserResponse>
{
    private readonly IUserRepository _userRepository;
    private readonly IMapper _mapper;
    
    public CreateUserCommandHandler(IUserRepository userRepository, IMapper mapper)
    {
        _userRepository = userRepository;
        _mapper = mapper;
    }
    
    public async Task<CreatedUserResponse> Handle(CreateUserCommand request, CancellationToken cancellationToken)
    {
        // Business rule kontrolü
        UserBusinessRules.UserEmailMustBeUnique(request.Email);
        
        // User entity'sini oluştur
        var user = _mapper.Map<User>(request);
        user.Status = UserStatus.Active;
        user.CreatedDate = DateTime.UtcNow;
        
        // Şifreyi hash'le
        user.PasswordHash = HashingHelper.HashPassword(request.Password);
        
        // Veritabanına kaydet
        var createdUser = await _userRepository.AddAsync(user);
        await _userRepository.SaveChangesAsync(cancellationToken);
        
        return new CreatedUserResponse { Id = createdUser.Id };
    }
}
```

### 🏗️ Infrastructure Katmanı
Infrastructure katmanı, dış servislerle iletişimi ve repository'leri içerir.

#### 📄 Dosya Yapısı
```
src/project/Infrastructure/
├── Persistence/
│   ├── Contexts/
│   │   └── CorporateAppDbContext.cs
│   ├── Configurations/
│   │   ├── UserConfiguration.cs
│   │   └── BookConfiguration.cs
│   ├── Repositories/
│   │   ├── EfUserRepository.cs
│   │   └── EfBookRepository.cs
│   └── SeedData/
│       └── DataSeeder.cs
├── Security/
│   ├── JWT/
│   │   ├── JwtHelper.cs
│   │   └── JwtConfiguration.cs
│   └── Keycloak/
│       └── KeycloakService.cs
└── Logging/
    └── Elasticsearch/
        └── ElasticsearchLogger.cs
```

#### 🗄️ Repository Pattern Implementation

**EfUserRepository.cs - Entity Framework Repository**
```csharp
// EfUserRepository.cs - Kullanıcı repository'si
public class EfUserRepository : EfRepositoryBase<User>, IUserRepository
{
    private readonly CorporateAppDbContext _context;
    
    public EfUserRepository(CorporateAppDbContext context) : base(context)
    {
        _context = context;
    }
    
    // Özel business metodları
    public async Task<User?> GetByEmailAsync(string email)
    {
        return await _context.Users
            .FirstOrDefaultAsync(u => u.Email == email);
    }
    
    public async Task<bool> IsEmailUniqueAsync(string email, Guid? excludeId = null)
    {
        return !await _context.Users
            .AnyAsync(u => u.Email == email && u.Id != excludeId);
    }
}
```

### 🌐 WebAPI Katmanı
WebAPI katmanı, HTTP endpoint'lerini ve middleware konfigürasyonunu içerir.

#### 📄 Dosya Yapısı
```
src/project/WebAPI/
├── Controllers/
│   ├── UsersController.cs
│   ├── BooksController.cs
│   └── AuthController.cs
├── Middleware/
│   ├── ExceptionMiddleware.cs
│   └── LoggingMiddleware.cs
├── Configuration/
│   ├── Program.cs
│   └── appsettings.json
└── Extensions/
    ├── ServiceRegistrationExtensions.cs
    └── SwaggerExtensions.cs
```

#### 🚀 Controller Örneği

**UsersController.cs - Kullanıcı API Controller**
```csharp
// UsersController.cs - Kullanıcı yönetim endpoint'leri
[ApiController]
[Route("api/v1/[controller]")]
public class UsersController : ControllerBase
{
    private readonly IMediator _mediator;
    
    public UsersController(IMediator mediator)
    {
        _mediator = mediator;
    }
    
    /// <summary>
    /// Yeni kullanıcı oluşturur
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserCommand command)
    {
        var result = await _mediator.Send(command);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }
    
    /// <summary>
    /// ID'ye göre kullanıcı getirir
    /// </summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var query = new GetByIdUserQuery { Id = id };
        var result = await _mediator.Send(query);
        return Ok(result);
    }
    
    /// <summary>
    /// Kullanıcı listesini sayfalı olarak getirir
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetList([FromQuery] PageRequest request)
    {
        var query = new GetListUserQuery { PageRequest = request };
        var result = await _mediator.Send(query);
        return Ok(result);
    }
}
```

#### 🛡️ Middleware Konfigürasyonu

**ExceptionMiddleware.cs - Global Hata Yönetimi**
```csharp
// ExceptionMiddleware.cs - Tüm uygulama hatalarını yakalar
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
            // Hataları logla
            _logger.LogError(ex, "Beklenmedik bir hata oluştu: {Error}", ex.Message);
            
            // Standart hata yanıtı
            context.Response.StatusCode = 500;
            context.Response.ContentType = "application/json";
            
            var errorResponse = new
            {
                StatusCode = 500,
                Message = "Sunucu tarafında bir hata oluştu",
                Details = ex.Message
            };
            
            await context.Response.WriteAsync(JsonSerializer.Serialize(errorResponse));
        }
    }
}
```

---

## 🎨 Frontend Mimarisi {#frontend-mimarisi}

### 📁 Proje Yapısı
```
frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── Layout/
│   │   │   ├── DashboardLayout.tsx
│   │   │   ├── Navbar.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── Common/
│   │   │   ├── Loading.tsx
│   │   │   └── ErrorBoundary.tsx
│   │   └── Forms/
│   │       ├── BookForm.tsx
│   │       └── UserForm.tsx
│   ├── pages/
│   │   ├── Dashboard.tsx
│   │   ├── Login.tsx
│   │   ├── Books.tsx
│   │   └── Users.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useApi.ts
│   │   └── useLocalStorage.ts
│   ├── services/
│   │   ├── api.ts
│   │   └── authService.ts
│   ├── types/
│   │   └── index.ts
│   ├── constants/
│   │   └── index.ts
│   └── utils/
│       ├── helpers.ts
│       └── validators.ts
├── package.json
└── tailwind.config.js
```

### 🔐 Authentication Mimarisi

**useAuth Hook - Authentication State Management**
```typescript
// useAuth.ts - Authentication state yönetimi
export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Keycloak ile giriş yapma
  const login = async () => {
    try {
      setLoading(true);
      const keycloak = await initKeycloak();
      
      if (keycloak.authenticated) {
        const userInfo = await getUserInfo();
        setUser(userInfo);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));
      }
    } catch (err) {
      setError('Giriş başarısız oldu');
    } finally {
      setLoading(false);
    }
  };

  // Çıkış yapma
  const logout = async () => {
    try {
      await logout();
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem(STORAGE_KEYS.USER_INFO);
    } catch (err) {
      setError('Çıkış başarısız oldu');
    }
  };

  return {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    logout
  };
};
```

**authService.ts - Keycloak Entegrasyonu**
```typescript
// authService.ts - Keycloak kimlik doğrulama servisi
export const initKeycloak = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (keycloakInstance) {
      resolve(keycloakInstance);
      return;
    }

    const keycloak = Keycloak(KEYCLOAK_CONFIG);
    
    keycloak.onReady = () => {
      console.log('🔑 Keycloak hazır');
      keycloakInstance = keycloak;
      resolve(keycloak);
    };

    keycloak.onAuthSuccess = () => {
      console.log('✅ Authentication başarılı');
      setupTokenRefresh();
    };

    keycloak.onAuthError = (error) => {
      console.error('❌ Authentication hatası:', error);
      reject(error);
    };

    keycloak.init({
      onLoad: 'check-sso',
      silentCheckSsoRedirect: true,
      checkLoginIframe: true
    });
  });
};
```

### 📊 Dashboard Component'leri

**Dashboard.tsx - Ana Kontrol Paneli**
```typescript
// Dashboard.tsx - Ana dashboard sayfası
const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { data: stats, loading } = useApi<DashboardStats>('/api/v1/dashboard/stats');
  const { data: recentBooks } = useApi<Book[]>('/api/v1/books/recent');
  const { data: recentUsers } = useApi<User[]>('/api/v1/users/recent');

  if (loading) return <Loading />;

  return (
    <DashboardLayout>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* İstatistik Kartları */}
        <StatCard
          title="Toplam Kitap"
          value={stats?.totalBooks || 0}
          icon={<BookOpenIcon />}
          color="blue"
        />
        <StatCard
          title="Aktif Kullanıcı"
          value={stats?.activeUsers || 0}
          icon={<UsersIcon />}
          color="green"
        />
        
        {/* Grafikler */}
        <div className="col-span-2">
          <h3 className="text-lg font-semibold mb-4">Aylık Kitap Ekleme</h3>
          <LineChart data={stats?.monthlyBooks} />
        </div>
        
        {/* Son Eklenenler */}
        <RecentBooksTable books={recentBooks} />
        <RecentUsersTable users={recentUsers} />
      </div>
    </DashboardLayout>
  );
};
```

### 🔌 API Service

**api.ts - Axios HTTP Client**
```typescript
// api.ts - HTTP isteklerini yöneten servis
class ApiService {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
    });

    // Request interceptor - Token ekleme
    this.axiosInstance.interceptors.request.use((config) => {
      const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Response interceptor - Token yenileme
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await this.refreshToken();
          // İsteği tekrar dene
          return this.axiosInstance.request(error.config);
        }
        return Promise.reject(error);
      }
    );
  }

  // GET isteği
  async get<T>(url: string): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.get(url);
    return response.data;
  }

  // POST isteği
  async post<T>(url: string, data: any): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.post(url, data);
    return response.data;
  }
}
```

---

## 🐳 Docker ve DevOps {#docker-ve-devops}

### 📋 Docker Compose Yapısı
```yaml
# docker-compose-simple.yml - Servis konfigürasyonu
version: '3.8'

services:
  # MSSQL Veritabanı
  mssql:
    image: mcr.microsoft.com/mssql/server:2022-latest
    container_name: corporateapp-mssql
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=CorporateApp123!
    ports:
      - "1433:1433"
    networks:
      - corporate-network

  # Elasticsearch - Loglama ve arama
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    container_name: corporateapp-elasticsearch
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
    ports:
      - "9200:9200"
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data
    networks:
      - corporate-network

  # Kibana - Log görüntüleme
  kibana:
    image: docker.elastic.co/kibana/kibana:8.11.0
    container_name: corporateapp-kibana
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
    ports:
      - "5601:5601"
    networks:
      - corporate-network
    depends_on:
      - elasticsearch

  # Keycloak - Kimlik doğrulama
  keycloak:
    image: quay.io/keycloak/keycloak:23.0.0
    container_name: corporateapp-keycloak
    environment:
      - KEYCLOAK_ADMIN=admin
      - KEYCLOAK_ADMIN=admin123
      - KC_DB=mssql
      - KC_DB_URL=jdbc:sqlserver://mssql:1433;databaseName=keycloak
      - KC_DB_USERNAME=sa
      - KC_DB_PASSWORD=CorporateApp123!
    ports:
      - "8080:8080"
    depends_on:
      - mssql
    networks:
      - corporate-network
    command: start-dev

networks:
  corporate-network:
    driver: bridge

volumes:
  elasticsearch_data:
```

### 🔄 Servislerin Çalışma Sırası

1. **Network Oluşturma**: Bridge network oluşturulur
2. **Veritabanı Başlatma**: MSSQL container'ı başlatılır
3. **Search Engine**: Elasticsearch başlatılır
4. **Loglama**: Kibana Elasticsearch'e bağlanır
5. **Authentication**: Keycloak MSSQL'e bağlanır
6. **Application**: .NET WebAPI başlatılır
7. **Frontend**: React uygulaması başlatılır

### 🔧 Environment Değişkenleri

**appsettings.json - Backend Konfigürasyonu**
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=corporateapp-mssql,1433;Database=CorporateAppDb;User Id=sa;Password=CorporateApp123!;TrustServerCertificate=true;MultipleActiveResultSets=true;"
  },
  "ElasticSearchConfig": {
    "ConnectionString": "http://corporateapp-elasticsearch:9200"
  },
  "Keycloak": {
    "Authority": "http://corporateapp-keycloak:8080/realms/corporate-app",
    "Audience": "account",
    "ClientId": "corporate-app-backend"
  }
}
```

---

## 🧪 Entegrasyon ve Test {#entegrasyon-ve-test}

### 🔄 Veri Akışı Diyagramı

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend    │────│   Backend API   │────│   Keycloak      │
│   (React)     │    │   (.NET 8)    │    │   (OpenID)     │
│               │    │               │    │                 │
│  Login/Logout │───▶│  JWT Auth      │───▶│  User Auth      │
│               │    │  Validation    │    │  Management     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                      │                      │
         ▼                      ▼                      ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   MSSQL DB    │────│ Elasticsearch   │────│   Kibana        │
│               │    │               │    │                 │
│ User/Book     │───▶│  Log Indexing │───▶│  Log Viewing    │
│ Data          │    │               │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### 🧪 API Test Senaryoları

#### 1. Authentication Test
```bash
# Keycloak ile token al
curl -X POST "http://localhost:8080/realms/corporate-app/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=password&client_id=corporate-app-frontend&username=admin&password=admin123"

# Backend API test
curl -X GET "http://localhost:5278/api/v1/users" \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

#### 2. CRUD Operations Test
```bash
# Yeni kullanıcı oluştur
curl -X POST "http://localhost:5278/api/v1/users" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Test","lastName":"User","email":"test@example.com","password":"Password123!"}'

# Kullanıcı listesi al
curl -X GET "http://localhost:5278/api/v1/users?pageIndex=1&pageSize=10" \
  -H "Authorization: Bearer <JWT_TOKEN>"

# Kitap ekle
curl -X POST "http://localhost:5278/api/v1/books" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Kitap","author":"Test Yazar","isbn":"978-3-16-148410-0","publicationYear":2023}'
```

### 📊 Monitoring ve Logging

**Serilog Konfigürasyonu**
```csharp
// Program.cs - Loglama konfigürasyonu
builder.Host.UseSerilog((context, configuration) =>
{
    // Elasticsearch'e loglama
    context.WriteTo.Elasticsearch(
        new ElasticsearchSinkOptions(new Uri(configuration["ElasticSearchConfig:ConnectionString"]),
        "logs-{0:yyyy.MM.dd}")
    {
        AutoRegisterTemplateVersion = AutoRegisterTemplateVersion.ESv7,
        AutoRegisterTemplateVersionOnElasticsearchVersion = new[] { "7.0.0" },
        TemplateName = "serilog-template",
        IndexFormat = "logs-{0:yyyy.MM.dd}",
        BatchAction = ElasticOpType.Index,
        Period = TimeSpan.FromDays(1),
        InlineFields = new Dictionary<string, object>
        {
            { "Field", "level" },
            { "Field", "message" },
            { "Field", "exception" }
        }
    });
    
    // Console'a loglama
    context.WriteTo.Console();
});
```

---

## 📋 Kod Standartları ve Best Practices {#kod-standartları}

### 🏗️ Backend Standartları

#### 1. Naming Conventions
- **Classes**: PascalCase (UserService, BookRepository)
- **Methods**: PascalCase (GetByIdAsync, CreateAsync)
- **Variables**: camelCase (userRepository, bookService)
- **Constants**: UPPER_SNAKE_CASE (API_BASE_URL, MAX_RETRY_COUNT)

#### 2. Error Handling
```csharp
// Global exception handling
public class GlobalExceptionHandler : IExceptionHandler
{
    public Task HandleExceptionAsync(ExceptionContext context)
    {
        var exception = context.Exception;
        
        // Loglama
        _logger.LogError(exception, "Global exception occurred");
        
        // Standart error response
        context.HttpContext.Response.StatusCode = 500;
        context.HttpContext.Response.ContentType = "application/json";
        
        var errorResponse = new
        {
            StatusCode = 500,
            Message = "Internal server error occurred",
            Details = exception.Message,
            Timestamp = DateTime.UtcNow
        };
        
        await context.HttpContext.Response.WriteAsync(JsonSerializer.Serialize(errorResponse));
    }
}
```

#### 3. Repository Pattern
```csharp
// Generic repository interface
public interface IRepository<T> where T : BaseEntity
{
    Task<T?> GetByIdAsync(Guid id);
    Task<IEnumerable<T>> GetListAsync();
    Task<T> AddAsync(T entity);
    Task<T> UpdateAsync(T entity);
    Task DeleteAsync(Guid id);
}

// Entity Framework implementation
public class EfRepositoryBase<T> : IRepository<T> where T : BaseEntity
{
    protected readonly CorporateAppDbContext _context;
    
    public EfRepositoryBase(CorporateAppDbContext context)
    {
        _context = context;
    }
    
    public async Task<T?> GetByIdAsync(Guid id)
    {
        return await _context.Set<T>().FindAsync(id);
    }
    
    public async Task<IEnumerable<T>> GetListAsync()
    {
        return await _context.Set<T>().ToListAsync();
    }
}
```

### 🎨 Frontend Standartları

#### 1. Component Structure
```typescript
// Component template
interface ComponentProps {
  title: string;
  data: any[];
  loading?: boolean;
}

const Component: React.FC<ComponentProps> = ({ title, data, loading = false }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      {loading ? (
        <Loading />
      ) : (
        <div className="space-y-4">
          {data.map(item => (
            <div key={item.id} className="border-b pb-2">
              {/* Item content */}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
```

#### 2. State Management
```typescript
// Custom hook template
export const useCustomHook = <T>(url: string) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await api.get<T>(url);
      setData(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [url]);

  return { data, loading, error, refetch: fetchData };
};
```

### 🔐 Security Best Practices

#### 1. JWT Configuration
```csharp
// JWT token options
services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = tokenOptions.SecurityKey
        };
    });
```

#### 2. CORS Configuration
```csharp
// CORS policy
services.AddCors(options =>
{
    options.AddPolicy("CorsPolicy", builder =>
    {
        builder.WithOrigins("http://localhost:3000")
               .AllowAnyMethod()
               .AllowAnyHeader()
               .AllowCredentials();
    });
});
```

### 📝 Documentation Standards

#### 1. API Documentation
```csharp
// Swagger/OpenAPI configuration
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("CorporateApp API v1", new OpenApiInfo
    {
        Title = "CorporateApp API",
        Version = "v1",
        Description = "Kurumsal uygulama API dokümantasyonu",
        Contact = new OpenApiContact
        {
            Name = "API Support",
            Email = "support@corporateapp.com"
        }
    });
});

// JWT authentication for Swagger
builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer"
    });
});
```

---

## 🎓 Sonuç ve Öneriler

Bu doküman, kurumsal full-stack uygulamasının tüm katmanlarını kapsamlı bir şekilde açıklamaktadır. Her katmanın sorumlulukları, birbiriyle olan ilişkileri ve veri akışları detaylandırılmıştır.

### 🏆 Öğrenim Noktaları
1. **CQRS Pattern**: Command ve Query ayrımı ile daha temiz ve test edilebilir kod
2. **Repository Pattern**: Veri erişim soyutlaması ile test edilebilirlik
3. **JWT Authentication**: Güvenli ve ölçeklenebilir kimlik yönetimi
4. **Docker Containerization**: Tutarlı ve tekrarlanabilir deployment
5. **Centralized Logging**: Elasticsearch ile merkezi loglama ve monitoring

### 🔮 Gelecek Geliştirmeler
1. **Microservice Migration**: Monolitik yapının service'lere ayrılması
2. **Event-Driven Architecture**: Asenkron iletişim için event bus kullanımı
3. **Advanced Monitoring**: Application Performance Monitoring (APM)
4. **CI/CD Pipeline**: Otomatik test ve deployment süreçleri
5. **Load Balancing**: Yüksek erişilebilirlik için load balancer

---

*Bu doküman, projenin tüm teknik ve kurumsal yönlerini kapsamlı bir şekilde açıklamakta olup hem eğitim hem de referans amaçlı kullanılabilir.*
