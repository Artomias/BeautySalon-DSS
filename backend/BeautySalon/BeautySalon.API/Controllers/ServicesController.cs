using BeautySalon.Core.DTOs.Service;
using BeautySalon.Core.Interfaces.Managers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BeautySalon.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ServicesController : ControllerBase
{
    private readonly IServiceManager _serviceManager;

    // Впроваджуємо Менеджер замість DbContext
    public ServicesController(IServiceManager serviceManager)
    {
        _serviceManager = serviceManager;
    }

    // GET: api/services
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ServiceDto>>> GetServices([FromQuery] ServiceFilterDto filter)
    {
        var services = await _serviceManager.GetServicesAsync(filter);

        // Return 200 OK with the list of services
        return Ok(services);
    }

    // POST: api/services
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<ServiceDto>> CreateService([FromBody] CreateServiceDto dto)
    {
        var responseDto = await _serviceManager.CreateServiceAsync(dto);

        // Return 201 Created
        return CreatedAtAction(nameof(GetServices), new { id = responseDto.Id }, responseDto);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateService(Guid id, [FromBody] CreateServiceDto dto)
    {
        try
        {
            await _serviceManager.UpdateServiceAsync(id, dto);

            // Return 200 OK
            return Ok();
        }
        catch (KeyNotFoundException ex)
        {
            // Return 404 Not Found if the service with the specified ID does not exist
            return NotFound(ex.Message);
        }
    }

    // DELETE: api/services/{id}
    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteService(Guid id)
    {
        try
        {
            await _serviceManager.DeleteServiceAsync(id);

            // Return 200 OK
            return Ok();
        }
        catch (KeyNotFoundException ex)
        {
            // Return 404 Not Found if the service with the specified ID does not exist
            return NotFound(ex.Message);
        }
    }
}