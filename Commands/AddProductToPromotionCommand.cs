namespace Mappery_Relacyjno_Obiektowe.Commands;

public class AddProductToPromotionCommand
{
    public Guid ProductId { get; set; }
    public decimal? PromotionPrice { get; set; }
}
