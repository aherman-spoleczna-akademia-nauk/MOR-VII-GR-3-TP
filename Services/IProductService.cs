using Mappery_Relacyjno_Obiektowe.Commands;
using Mappery_Relacyjno_Obiektowe.DTOS;

namespace Mappery_Relacyjno_Obiektowe.Services;

public interface IProductService
{
    Task<ResultDto> CreateAsync(CreateProductCommand command);
    Task<IEnumerable<ProductPromoDto>> GetPromotedProducts();
    Task<ProductDto?> GetProductById(Guid id);
    Task<ResultDto> AddProductToPromotion(AddProductToPromotionCommand command);
    Task<ResultDto> RemoveProductFromPromotion(RemoveProductFromPromotionCommand command);
}
