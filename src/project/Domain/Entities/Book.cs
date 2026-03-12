using NArchitecture.Core.Persistence.Repositories;

namespace Domain.Entities;

// Kitap entity'si - veritabanındaki Books tablosunu temsil eder
// Entity<Guid> sınıfından miras alarak Id, CreatedDate, UpdatedDate gibi ortak alanları içerir
public class Book : Entity<Guid>
{
    // Kitabın adı - zorunlu alan
    public string Title { get; set; } = string.Empty;
    
    // Kitabın yazarı - zorunlu alan  
    public string Author { get; set; } = string.Empty;
    
    // Kitabın ISBN numarası - benzersiz olmalı
    public string ISBN { get; set; } = string.Empty;
    
    // Yayın yılı - nullable olabilir
    public int? PublishYear { get; set; }
    
    // Kitabın açıklaması - opsionel alan
    public string? Description { get; set; }
    
    // Kitap aktif mi? - soft delete için kullanılabilir
    public bool IsActive { get; set; } = true;
}
