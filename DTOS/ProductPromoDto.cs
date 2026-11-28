using System.Reflection.PortableExecutable;

namespace Mappery_Relacyjno_Obiektowe.DTOS;

public class ProductPromoDto
{
    public Guid Id { get; set; }
    public string? Title { get; set; }
    public decimal StandardPrice { get; set; }
    public decimal PromotionPrice { get; set; }
    public string? CategoryName { get; set; }
    public string? BrandName { get; set; }
    public string? PhotoUrl { get; set; }
}
