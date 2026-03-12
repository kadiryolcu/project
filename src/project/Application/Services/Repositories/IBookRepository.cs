using Domain.Entities;
using NArchitecture.Core.Persistence.Repositories;

namespace Application.Services.Repositories;

// Kitap repository interface'i - veritabanı işlemlerini tanımlar
// Generic repository pattern'i kullanır
public interface IBookRepository : IAsyncRepository<Book, Guid>
{
    // Kitap'a özel ek metodlar buraya eklenebilir
    // Örnek: Task<Book?> GetByISBNAsync(string isbn);
}
