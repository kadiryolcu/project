using Application.Features.Books.Dtos;
using AutoMapper;
using Domain.Entities;

namespace Application.Features.Books.Profiles;

// AutoMapper profile'i - Book entity'si ile DTO'lar arasında mapping yapar
// Entity ve DTO nesneleri arasında dönüşüm sağlar
public class BookMappingProfile : Profile
{
    public BookMappingProfile()
    {
        // Book entity'sinden BookDto'ya mapping
        CreateMap<Book, BookDto>()
            .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Id))
            .ForMember(dest => dest.Title, opt => opt.MapFrom(src => src.Title))
            .ForMember(dest => dest.Author, opt => opt.MapFrom(src => src.Author))
            .ForMember(dest => dest.ISBN, opt => opt.MapFrom(src => src.ISBN))
            .ForMember(dest => dest.PublishYear, opt => opt.MapFrom(src => src.PublishYear))
            .ForMember(dest => dest.Description, opt => opt.MapFrom(src => src.Description))
            .ForMember(dest => dest.IsActive, opt => opt.MapFrom(src => src.IsActive))
            .ForMember(dest => dest.CreatedDate, opt => opt.MapFrom(src => src.CreatedDate))
            .ForMember(dest => dest.UpdatedDate, opt => opt.MapFrom(src => src.UpdatedDate));

        // CreateBookDto'dan Book entity'sine mapping
        CreateMap<CreateBookDto, Book>()
            .ForMember(dest => dest.Id, opt => opt.Ignore()) // Id otomatik atanır
            .ForMember(dest => dest.CreatedDate, opt => opt.Ignore()) // CreatedDate otomatik atanır
            .ForMember(dest => dest.UpdatedDate, opt => opt.Ignore()) // UpdatedDate otomatik güncellenir
            .ForMember(dest => dest.IsActive, opt => opt.MapFrom(src => true)); // Varsayılan olarak aktif

        // UpdateBookDto'dan Book entity'sine mapping
        CreateMap<UpdateBookDto, Book>()
            .ForMember(dest => dest.Id, opt => opt.Ignore()) // Id route'dan gelir
            .ForMember(dest => dest.CreatedDate, opt => opt.Ignore()) // CreatedDate değişmez
            .ForMember(dest => dest.UpdatedDate, opt => opt.Ignore()); // UpdatedDate otomatik güncellenir
    }
}
