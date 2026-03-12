using Application.Features.Books.Commands.CreateBook;
using Application.Features.Books.Commands.DeleteBook;
using Application.Features.Books.Commands.UpdateBook;
using Application.Features.Books.Dtos;
using Application.Features.Books.Queries.GetBookById;
using Application.Features.Books.Queries.GetBookList;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NArchitecture.Core.Application.Requests;
using NArchitecture.Core.Application.Responses;

namespace WebAPI.Controllers;

// Kitap controller'ı - Book CRUD işlemlerini yönetir
// API versioning kullanarak /api/v1/books endpoint'ini sağlar
[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
[Authorize] // Keycloak JWT authentication gerektirir
public class BooksController : ControllerBase
{
    private readonly IMediator _mediator;

    public BooksController(IMediator mediator)
    {
        _mediator = mediator;
    }

    // GET /api/v1/books - Tüm kitapları listeler
    [HttpGet]
    public async Task<IActionResult> GetList([FromQuery] PageRequest pageRequest)
    {
        GetBookListQuery getListQuery = new() { PageRequest = pageRequest };
        GetListResponse<BookDto> result = await _mediator.Send(getListQuery);
        return Ok(result);
    }

    // GET /api/v1/books/{id} - ID'ye göre kitap getirir
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById([FromRoute] Guid id)
    {
        GetBookByIdQuery getByIdQuery = new() { Id = id };
        BookDto result = await _mediator.Send(getByIdQuery);
        return Ok(result);
    }

    // POST /api/v1/books - Yeni kitap oluşturur
    [HttpPost]
    public async Task<IActionResult> Add([FromBody] CreateBookDto createBookDto)
    {
        CreateBookCommand createBookCommand = new()
        {
            Title = createBookDto.Title,
            Author = createBookDto.Author,
            ISBN = createBookDto.ISBN,
            PublishYear = createBookDto.PublishYear,
            Description = createBookDto.Description
        };

        BookDto result = await _mediator.Send(createBookCommand);
        return StatusCode(201, result); // Created
    }

    // PUT /api/v1/books/{id} - Kitabı günceller
    [HttpPut("{id}")]
    public async Task<IActionResult> Update([FromRoute] Guid id, [FromBody] UpdateBookDto updateBookDto)
    {
        UpdateBookCommand updateBookCommand = new()
        {
            Id = id,
            Title = updateBookDto.Title,
            Author = updateBookDto.Author,
            ISBN = updateBookDto.ISBN,
            PublishYear = updateBookDto.PublishYear,
            Description = updateBookDto.Description,
            IsActive = updateBookDto.IsActive
        };

        BookDto result = await _mediator.Send(updateBookCommand);
        return Ok(result);
    }

    // DELETE /api/v1/books/{id} - Kitabı siler
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete([FromRoute] Guid id)
    {
        DeleteBookCommand deleteBookCommand = new() { Id = id };
        BookDto result = await _mediator.Send(deleteBookCommand);
        return Ok(result);
    }
}
