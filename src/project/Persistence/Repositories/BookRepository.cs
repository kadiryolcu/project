using Application.Services.Repositories;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using NArchitecture.Core.Persistence.Repositories;
using Persistence.Contexts;

namespace Persistence.Repositories;

// Kitap repository implementasyonu - veritabanı işlemlerini gerçekleştirir
// Generic repository pattern'i kullanır
public class BookRepository : EfRepositoryBase<Book, Guid, BaseDbContext>, IBookRepository
{
    public BookRepository(BaseDbContext context) : base(context)
    {
    }

    // Kitap'a özel ek metodlar buraya eklenebilir
    // Örnek: ISBN'e göre kitap getirme
    public async Task<Book?> GetByISBNAsync(string isbn)
    {
        return await Context.Books.FirstOrDefaultAsync(b => b.ISBN == isbn);
    }
}
