using Application.Features.Books.Dtos;
using Application.Services.Repositories;
using AutoMapper;
using Domain.Entities;
using MediatR;

namespace Application.Features.Books.Commands.CreateBook;

// Kitap oluşturma komutu - CQRS pattern'i için Command sınıfı
// POST /api/v1/books endpoint'ini kullanır
public class CreateBookCommand : IRequest<BookDto>
{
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
}

// CreateBookCommand handler'ı - komutun işlendiği sınıf
// Business logic'i içerir
public class CreateBookCommandHandler : IRequestHandler<CreateBookCommand, BookDto>
{
    private readonly IBookRepository _bookRepository;
    private readonly IMapper _mapper;

    public CreateBookCommandHandler(IBookRepository bookRepository, IMapper mapper)
    {
        _bookRepository = bookRepository;
        _mapper = mapper;
    }

    // Komutu işleyen metot
    public async Task<BookDto> Handle(CreateBookCommand request, CancellationToken cancellationToken)
    {
        // Aynı ISBN ile kitap var mı kontrol et
        var existingBook = await _bookRepository.GetAsync(b => b.ISBN == request.ISBN);
        if (existingBook != null)
            throw new Exception("Bu ISBN numarası ile zaten bir kitap mevcut");

        // Yeni kitap entity'si oluştur
        var book = new Book
        {
            Title = request.Title,
            Author = request.Author,
            ISBN = request.ISBN,
            PublishYear = request.PublishYear,
            Description = request.Description,
            IsActive = true
        };

        // Veritabanına ekle
        var createdBook = await _bookRepository.AddAsync(book);

        // Entity'yi DTO'ya çevir ve geri döndür
        return _mapper.Map<BookDto>(createdBook);
    }
}
