using CampusHub.Application.Departments;
using Microsoft.AspNetCore.Mvc;

namespace CampusHub.Api.Controllers;

/// <summary>
/// Thin controller: HTTP in → call the use case → DTO out. No business logic, no try/catch.
/// </summary>
[ApiController]
[Route("api/departments")]
public sealed class DepartmentsController : ControllerBase
{
    private readonly IDepartmentService _departmentService;

    public DepartmentsController(IDepartmentService departmentService)
    {
        _departmentService = departmentService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<DepartmentDto>>> List(CancellationToken cancellationToken) =>
        Ok(await _departmentService.ListAsync(cancellationToken));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<DepartmentDto>> GetById(Guid id, CancellationToken cancellationToken) =>
        Ok(await _departmentService.GetByIdAsync(id, cancellationToken));

    [HttpPost]
    public async Task<ActionResult<DepartmentDto>> Create(
        SaveDepartmentRequest request,
        CancellationToken cancellationToken)
    {
        var department = await _departmentService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = department.Id }, department);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<DepartmentDto>> Update(
        Guid id,
        SaveDepartmentRequest request,
        CancellationToken cancellationToken) =>
        Ok(await _departmentService.UpdateAsync(id, request, cancellationToken));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _departmentService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
