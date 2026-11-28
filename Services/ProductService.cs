using Mappery_Relacyjno_Obiektowe.Commands;
using Mappery_Relacyjno_Obiektowe.Database;
using Mappery_Relacyjno_Obiektowe.Database.Entities;
using Mappery_Relacyjno_Obiektowe.DTOS;
using Mappery_Relacyjno_Obiektowe.Mapping;
using Microsoft.EntityFrameworkCore;

namespace Mappery_Relacyjno_Obiektowe.Services;

public class ProductService : IProductService
{
    private readonly MarketContext _context;

    public ProductService(MarketContext context)
    {
        _context = context;
    }

    public async Task<ResultDto> CreateAsync(CreateProductCommand command)
    {
        using (var transaction = await _context.Database.BeginTransactionAsync())
        {
            try
            {
                var errors = new List<string>();

                if (string.IsNullOrWhiteSpace(command.Title))
                    errors.Add("Brak nazwy produktu");

                if (string.IsNullOrWhiteSpace(command.DescriptionOne))
                    errors.Add("Brak opisu produktu");

                if (command.StandardPrice <= 0)
                    errors.Add("Nieprawidłowa cena standardowa produktu");

                if (command.PromotionPrice.HasValue)
                {
                    if (command.PromotionPrice <= 0)
                        errors.Add("Nieprawidłowa cena promocyjna produktu");
                }

                if (command.Quantity <= 0)
                    errors.Add("Nieprawidłowa ilość w magazynie dla produktu");

                if (command.PhotoUrls.Count == 0)
                    errors.Add("Brak przynajmniej jednego zdjęcia produktu");

                foreach (var item in command.PhotoUrls)
                {
                    if (string.IsNullOrWhiteSpace(item))
                    {
                        errors.Add("Nieprawidłowy link do zdjęcia");
                        break;
                    }
                }

                if (command.CategoryId == Guid.Empty)
                    errors.Add("Nieprawidłowa kategoria produktu");


                if (command.BrandId == Guid.Empty)
                    errors.Add("Nieprawidłowa marka produktu");


                if (errors.Count > 0)
                    return new ResultDto { Success = false, ErrorType = ErrorType.NO_DATA, Error = string.Join(", ", errors) };

                var product = new Product
                {
                    CategoryId = command.CategoryId,
                    BrandId = command.BrandId,
                    Title = command.Title!,
                    DescriptionOne = command.DescriptionOne!,
                    DescriptionTwo = command.DescriptionTwo,
                    DescriptionThree = command.DescriptionThree,
                    StandardPrice = command.StandardPrice,
                    PromotionPrice = command.PromotionPrice,
                    Quantity = command.Quantity
                };

                _context.Products.Add(product);
                await _context.SaveChangesAsync();

                foreach (var item in command.PhotoUrls)
                {
                    var photo = new Photo { Url = item, ProductId = product.Id };
                    _context.Photos.Add(photo);
                }

                await _context.SaveChangesAsync();

                var dbProduct = _context.Products
                    .Include(p => p.Category)
                    .Include(p => p.Brand)
                    .Include(p => p.Photos)
                    .FirstOrDefault(p => p.Id == product.Id);


                var dto = dbProduct!.MapProduct();
                await transaction.CommitAsync();
                return new ResultDto { Success = true, Data = dto };
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return new ResultDto { Success = false, ErrorType = ErrorType.DUPLICATED, Error = $"Wystąpił błąd: {ex.Message}" };
            }
        }
    }

    public async Task<IEnumerable<ProductPromoDto>> GetPromotedProducts()
    {
        var query = _context.Products
            .Include(p => p.Category)
            .Include(p => p.Brand)
            .Include(p => p.Photos)
            .Where(p => p.IsActive
            && p.PromotionPrice.HasValue
            && p.Quantity > 0)
            .OrderBy(p => p.Title)
            .AsNoTracking();

        return await query.Select(q => q.MapProductPromo()).ToListAsync();
    }

    public async Task<ProductDto?> GetProductById(Guid id)
    {
        var query = await _context.Products
            .AsNoTracking()
           .Include(p => p.Category)
           .Include(p => p.Brand)
           .Include(p => p.Photos)
           .FirstOrDefaultAsync(p => p.Id == id);

        if (query is null)
            return null;

        return query.MapProduct();
    }

    public async Task<ResultDto> AddProductToPromotion(AddProductToPromotionCommand command)
    {
        try
        {
            var product = await _context.Products
           .FirstOrDefaultAsync(p => p.Id == command.ProductId);

            if (product is null)
                return new ResultDto { Success = false, Error = "Brak produktu o podanym id" };

            if (command.PromotionPrice.HasValue)
            {
                if (command.PromotionPrice >= product.StandardPrice)
                        return new ResultDto { Success = false, Error = "Cena promocyjna wyższa od ceny standardowej" }; 

                product.PromotionPrice = command.PromotionPrice;
            }
            else
            {
                decimal price = product.StandardPrice - (product.StandardPrice * 0.1m);
                product.PromotionPrice = Math.Floor(price);
            }

            await _context.SaveChangesAsync();
            return new ResultDto { Success = true, Data = $"Produkt o Id: {product.Id.ToString()} został dodany do promocji z ceną {product.PromotionPrice.ToString()} zł" };
        }
        catch (Exception ex)
        {
            return new ResultDto { Success = false, Error = $"Błąd: {ex.Message}" };
        }
    }

    public async Task<ResultDto> RemoveProductFromPromotion(RemoveProductFromPromotionCommand command)
    {
        try
        {
            var product = await _context.Products
           .FirstOrDefaultAsync(p => p.Id == command.ProductId);

            if (product is null)
                return new ResultDto { Success = false, Error = "Brak produktu o podanym id" };

            product.PromotionPrice = null;
            await _context.SaveChangesAsync();
            return new ResultDto { Success = true, Data = $"Produkt o Id: {product.Id.ToString()} został zdjęty z promocji" };
        }
        catch (Exception ex)
        {
            return new ResultDto { Success = false, Error = $"Błąd: {ex.Message}" };
        }

       
        
    }
}
