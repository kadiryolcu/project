using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.EntityConfigurations;

// Book entity'si için EF Core konfigürasyonu
// Veritabanı tablo yapısını ve ilişkilerini tanımlar
public class BookConfiguration : IEntityTypeConfiguration<Book>
{
    public void Configure(EntityTypeBuilder<Book> builder)
    {
        // Tablo adını belirle
        builder.ToTable("Books");
        
        // Primary key'i belirle
        builder.HasKey(b => b.Id);
        
        // Title alanı için konfigürasyon
        builder.Property(b => b.Title)
            .IsRequired() // Zorunlu alan
            .HasMaxLength(200); // Max 200 karakter
        
        // Author alanı için konfigürasyon
        builder.Property(b => b.Author)
            .IsRequired() // Zorunlu alan
            .HasMaxLength(150); // Max 150 karakter
        
        // ISBN alanı için konfigürasyon
        builder.Property(b => b.ISBN)
            .IsRequired() // Zorunlu alan
            .HasMaxLength(20); // Max 20 karakter
        
        // PublishYear alanı için konfigürasyon
        builder.Property(b => b.PublishYear)
            .IsRequired(false); // Opsionel alan
        
        // Description alanı için konfigürasyon
        builder.Property(b => b.Description)
            .IsRequired(false) // Opsionel alan
            .HasMaxLength(1000); // Max 1000 karakter
        
        // IsActive alanı için konfigürasyon
        builder.Property(b => b.IsActive)
            .IsRequired() // Zorunlu alan
            .HasDefaultValue(true); // Varsayılan değer true
        
        // CreatedDate alanı için konfigürasyon
        builder.Property(b => b.CreatedDate)
            .IsRequired() // Zorunlu alan
            .HasDefaultValueSql("GETDATE()"); // Varsayılan olarak şu anki tarih
        
        // UpdatedDate alanı için konfigürasyon
        builder.Property(b => b.UpdatedDate)
            .IsRequired(false); // Opsionel alan
        
        // Soft delete için filtre (sadece aktif kitapları getir)
        builder.HasQueryFilter(b => b.IsActive);
    }
}
