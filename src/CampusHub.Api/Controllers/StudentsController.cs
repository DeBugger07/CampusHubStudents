using CampusHub.Application.Common.Models;
using CampusHub.Application.Students;
using Microsoft.AspNetCore.Mvc;

namespace CampusHub.Api.Controllers;

[ApiController]
[Route("api/students")]
public sealed class StudentsController : ControllerBase
{
    private readonly IStudentService _studentService;

    public StudentsController(IStudentService studentService)
    {
        _studentService = studentService;
    }

    /// <summary>Search students with optional filters and paging.</summary>
    /// <example>GET /api/students?search=sharma&amp;status=Active&amp;page=1&amp;pageSize=10</example>
    [HttpGet]
    public async Task<ActionResult<PagedResult<StudentDto>>> Search(
        [FromQuery] StudentQuery query,
        CancellationToken cancellationToken) =>
        Ok(await _studentService.SearchAsync(query, cancellationToken));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<StudentDto>> GetById(Guid id, CancellationToken cancellationToken) =>
        Ok(await _studentService.GetByIdAsync(id, cancellationToken));

    [HttpPost]
    public async Task<ActionResult<StudentDto>> Create(CreateStudentRequest request, CancellationToken cancellationToken)
    {
        var student = await _studentService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = student.Id }, student);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<StudentDto>> Update(
        Guid id,
        UpdateStudentRequest request,
        CancellationToken cancellationToken) =>
        Ok(await _studentService.UpdateAsync(id, request, cancellationToken));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _studentService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }

    // Actions are verbs on a resource: POST /api/students/{id}/promote

    [HttpPost("{id:guid}/promote")]
    public async Task<ActionResult<StudentDto>> Promote(Guid id, CancellationToken cancellationToken) =>
        Ok(await _studentService.PromoteAsync(id, cancellationToken));

    [HttpPost("{id:guid}/suspend")]
    public async Task<ActionResult<StudentDto>> Suspend(Guid id, CancellationToken cancellationToken) =>
        Ok(await _studentService.SuspendAsync(id, cancellationToken));

    [HttpPost("{id:guid}/reactivate")]
    public async Task<ActionResult<StudentDto>> Reactivate(Guid id, CancellationToken cancellationToken) =>
        Ok(await _studentService.ReactivateAsync(id, cancellationToken));

    [HttpPost("{id:guid}/graduate")]
    public async Task<ActionResult<StudentDto>> Graduate(Guid id, CancellationToken cancellationToken) =>
        Ok(await _studentService.GraduateAsync(id, cancellationToken));
}
