namespace Application.Features.Books.Dtos;

// Kitap DTO'su - API response'larında kullanılır
// Entity bilgilerini dış dünyaya aktarmak için kullanılır
public class BookDto
{
    // Kitap ID'si
    public int Id { get; set; }
    
    // Kitap adı
    public string Title { get; set; } = string.Empty;
    
    // Yazar adı
    public string Author { get; set; } = string.Empty;
    
    // ISBN numarası
    public string ISBN { get; set; } = string.Empty;
    
    // Yayın yılı
    public int? PublishYear { get; set; }
    
    // Kitap açıklaması
    public string? Description { get; set; }
    
    // Kitap aktif mi?
    public bool IsActive { get; set; }
    
    // Oluşturulma tarihi
    public DateTime CreatedDate { get; set; }
    
    // Güncellenme tarihi
    public DateTime? UpdatedDate { get; set; }
}
