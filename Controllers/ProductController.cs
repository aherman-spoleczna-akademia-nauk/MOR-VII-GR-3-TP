using Mappery_Relacyjno_Obiektowe.Commands;
using Mappery_Relacyjno_Obiektowe.Database.Entities;
using Mappery_Relacyjno_Obiektowe.DTOS;
using Mappery_Relacyjno_Obiektowe.Services;
using Microsoft.AspNetCore.Mvc;

namespace Mappery_Relacyjno_Obiektowe.Controllers;

[ApiController]
[Route("api/product")]
public class ProductController : ControllerBase
{
    private readonly IProductService _service;

    public ProductController(IProductService service)
    {
        _service = service;
    }


    [HttpGet]
    [Route("promo")]
    public async Task<IActionResult> GetPromotedProducts()
    {
        var dtos = await _service.GetPromotedProducts();
        if (dtos.Count() == 0)
            return NoContent();
        else
            return Ok(dtos);
    }

    [HttpGet]
    public async Task<IActionResult> GetProductById([FromQuery] Guid id)
    {
        var dto = await _service.GetProductById(id);
        if (dto is null)
            return BadRequest("Brak produktu o podanym Id");

        return Ok(dto);
    }

    [HttpPost]
    public async Task<IActionResult> Addasync(CreateProductCommand command)
    {
        var result = await _service.CreateAsync(command);
        if (!result.Success)
            return BadRequest(result.Error);

        var data = result.Data as ProductDto;
        return Created("", data);
    }

    [HttpPut]
    [Route("addpromo")]
    public async Task<IActionResult> AddProductToPromotion(AddProductToPromotionCommand command)
    {
        var result = await _service.AddProductToPromotion(command);
        if (result.Success)
        {
            var data = result.Data as string;
            return Ok(data);
        }

        return BadRequest(result.Error);
    }

    [HttpPut]
    [Route("cancelpromo")]
    public async Task<IActionResult> CancelProductFromPromotion(RemoveProductFromPromotionCommand command)
    {
        var result = await _service.RemoveProductFromPromotion(command);
        if (result.Success)
        {
            var data = result.Data as string;
            return Ok(data);
        }

        return BadRequest(result.Error);
    }
}
