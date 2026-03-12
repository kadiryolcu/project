using Application.Features.Books.Dtos;
using Application.Services.Repositories;
using AutoMapper;
using Domain.Entities;
using MediatR;

namespace Application.Features.Books.Queries.GetBookById;

// ID'ye göre kitap getirme sorgusu - CQRS pattern'i için Query sınıfı
// GET /api/v1/books/{id} endpoint'ini kullanır
public class GetBookByIdQuery : IRequest<BookDto>
{
    // Getirilecek kitabın ID'si
    public Guid Id { get; set; }
}

// GetBookByIdQuery handler'ı - sorgunun işlendiği sınıf
// Business logic'i içerir
public class GetBookByIdQueryHandler : IRequestHandler<GetBookByIdQuery, BookDto>
{
    private readonly IBookRepository _bookRepository;
    private readonly IMapper _mapper;

    public GetBookByIdQueryHandler(IBookRepository bookRepository, IMapper mapper)
    {
        _bookRepository = bookRepository;
        _mapper = mapper;
    }

    // Sorguyu işleyen metot
    public async Task<BookDto> Handle(GetBookByIdQuery request, CancellationToken cancellationToken)
    {
        // ID'ye göre kitabı veritabanından al
        var book = await _bookRepository.GetAsync(b => b.Id == request.Id);
        if (book == null)
            throw new Exception("Kitap bulunamadı");

        // Entity'yi DTO'ya çevir ve geri döndür
        return _mapper.Map<BookDto>(book);
    }
}
