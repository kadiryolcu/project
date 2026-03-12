using Application.Features.Books.Dtos;
using Application.Services.Repositories;
using AutoMapper;
using Domain.Entities;
using MediatR;

namespace Application.Features.Books.Commands.UpdateBook;

// Kitap güncelleme komutu - CQRS pattern'i için Command sınıfı
// PUT /api/v1/books/{id} endpoint'ini kullanır
public class UpdateBookCommand : IRequest<BookDto>
{
    // Güncellenecek kitabın ID'si
    public Guid Id { get; set; }
    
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
    public bool IsActive { get; set; } = true;
}

// UpdateBookCommand handler'ı - komutun işlendiği sınıf
// Business logic'i içerir
public class UpdateBookCommandHandler : IRequestHandler<UpdateBookCommand, BookDto>
{
    private readonly IBookRepository _bookRepository;
    private readonly IMapper _mapper;

    public UpdateBookCommandHandler(IBookRepository bookRepository, IMapper mapper)
    {
        _bookRepository = bookRepository;
        _mapper = mapper;
    }

    // Komutu işleyen metot
    public async Task<BookDto> Handle(UpdateBookCommand request, CancellationToken cancellationToken)
    {
        // Güncellenecek kitabı veritabanından al
        var book = await _bookRepository.GetAsync(b => b.Id == request.Id);
        if (book == null)
            throw new Exception("Kitap bulunamadı");

        // Aynı ISBN ile başka bir kitap var mı kontrol et (kendisi hariç)
        var existingBook = await _bookRepository.GetAsync(b => b.ISBN == request.ISBN && b.Id != request.Id);
        if (existingBook != null)
            throw new Exception("Bu ISBN numarası ile zaten başka bir kitap mevcut");

        // Kitap bilgilerini güncelle
        book.Title = request.Title;
        book.Author = request.Author;
        book.ISBN = request.ISBN;
        book.PublishYear = request.PublishYear;
        book.Description = request.Description;
        book.IsActive = request.IsActive;

        // Veritabanında güncelle
        var updatedBook = await _bookRepository.UpdateAsync(book);

        // Entity'yi DTO'ya çevir ve geri döndür
        return _mapper.Map<BookDto>(updatedBook);
    }
}
