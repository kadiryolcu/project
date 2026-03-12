using FluentValidation;

namespace Application.Features.Books.Dtos;

// Kitap güncelleme DTO'su - PUT request'lerinde kullanılır
// Gerekli validasyon kuralları ile birlikte gelir
public class UpdateBookDto
{
    // Kitap adı - zorunlu alan, max 200 karakter
    public string Title { get; set; } = string.Empty;
    
    // Yazar adı - zorunlu alan, max 150 karakter
    public string Author { get; set; } = string.Empty;
    
    // ISBN numarası - zorunlu alan, benzersiz olmalı
    public string ISBN { get; set; } = string.Empty;
    
    // Yayın yılı - opsionel, 1000-9999 arası olmalı
    public int? PublishYear { get; set; }
    
    // Kitap açıklaması - opsionel, max 1000 karakter
    public string? Description { get; set; }
    
    // Kitap aktif mi? - güncellenebilir
    public bool IsActive { get; set; } = true;
}

// UpdateBookDto için FluentValidation validator'ü
// Gelen verilerin doğruluğunu kontrol eder
public class UpdateBookDtoValidator : AbstractValidator<UpdateBookDto>
{
    public UpdateBookDtoValidator()
    {
        // Title validasyonu
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Kitap adı boş olamaz")
            .MaximumLength(200).WithMessage("Kitap adı en fazla 200 karakter olabilir");
        
        // Author validasyonu
        RuleFor(x => x.Author)
            .NotEmpty().WithMessage("Yazar adı boş olamaz")
            .MaximumLength(150).WithMessage("Yazar adı en fazla 150 karakter olabilir");
        
        // ISBN validasyonu
        RuleFor(x => x.ISBN)
            .NotEmpty().WithMessage("ISBN numarası boş olamaz")
            .Matches(@"^(?=(?:\D*\d){10}(?:(?:\D*\d){3})?$)[\d-]+$").WithMessage("Geçerli bir ISBN formatı giriniz");
        
        // PublishYear validasyonu
        RuleFor(x => x.PublishYear)
            .GreaterThan(999).WithMessage("Yayın yılı 1000'den büyük olmalı")
            .LessThan(10000).WithMessage("Yayın yılı 9999'dan küçük olmalı")
            .When(x => x.PublishYear.HasValue);
        
        // Description validasyonu
        RuleFor(x => x.Description)
            .MaximumLength(1000).WithMessage("Açıklama en fazla 1000 karakter olabilir")
            .When(x => !string.IsNullOrEmpty(x.Description));
    }
}
