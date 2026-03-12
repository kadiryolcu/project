using Application.Features.Books.Dtos;
using Application.Services.Repositories;
using AutoMapper;
using Domain.Entities;
using MediatR;
using NArchitecture.Core.Application.Requests;
using NArchitecture.Core.Application.Responses;
using NArchitecture.Core.Persistence.Paging;

namespace Application.Features.Books.Queries.GetBookList;

// Kitap listesi getirme sorgusu - CQRS pattern'i için Query sınıfı
// GET /api/v1/books endpoint'ini kullanır
public class GetBookListQuery : IRequest<GetListResponse<BookDto>>
{
    // Sayfalama için istek parametreleri
    public PageRequest PageRequest { get; set; } = new();
}

// GetBookListQuery handler'ı - sorgunun işlendiği sınıf
// Business logic'i içerir
public class GetBookListQueryHandler : IRequestHandler<GetBookListQuery, GetListResponse<BookDto>>
{
    private readonly IBookRepository _bookRepository;
    private readonly IMapper _mapper;

    public GetBookListQueryHandler(IBookRepository bookRepository, IMapper mapper)
    {
        _bookRepository = bookRepository;
        _mapper = mapper;
    }

    // Sorguyu işleyen metot
    public async Task<GetListResponse<BookDto>> Handle(GetBookListQuery request, CancellationToken cancellationToken)
    {
        // Sayfalama parametrelerine göre kitapları veritabanından al
        IPaginate<Book> books = await _bookRepository.GetListAsync(
            index: request.PageRequest.PageIndex,
            size: request.PageRequest.PageSize
        );

        // Entity listesini DTO listesine çevir
        GetListResponse<BookDto> response = _mapper.Map<GetListResponse<BookDto>>(books);
        return response;
    }
}
