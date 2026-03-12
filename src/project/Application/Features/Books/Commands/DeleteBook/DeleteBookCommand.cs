using Application.Features.Books.Dtos;
using Application.Services.Repositories;
using AutoMapper;
using Domain.Entities;
using MediatR;

namespace Application.Features.Books.Commands.DeleteBook;

// Kitap silme komutu - CQRS pattern'i için Command sınıfı
// DELETE /api/v1/books/{id} endpoint'ini kullanır
public class DeleteBookCommand : IRequest<BookDto>
{
    // Silinecek kitabın ID'si
    public Guid Id { get; set; }
}

// DeleteBookCommand handler'ı - komutun işlendiği sınıf
// Business logic'i içerir
public class DeleteBookCommandHandler : IRequestHandler<DeleteBookCommand, BookDto>
{
    private readonly IBookRepository _bookRepository;
    private readonly IMapper _mapper;

    public DeleteBookCommandHandler(IBookRepository bookRepository, IMapper mapper)
    {
        _bookRepository = bookRepository;
        _mapper = mapper;
    }

    // Komutu işleyen metot
    public async Task<BookDto> Handle(DeleteBookCommand request, CancellationToken cancellationToken)
    {
        // Silinecek kitabı veritabanından al
        var book = await _bookRepository.GetAsync(b => b.Id == request.Id);
        if (book == null)
            throw new Exception("Kitap bulunamadı");

        // Kitabı sil (hard delete)
        var deletedBook = await _bookRepository.DeleteAsync(book);

        // Entity'yi DTO'ya çevir ve geri döndür
        return _mapper.Map<BookDto>(deletedBook);
    }
}
