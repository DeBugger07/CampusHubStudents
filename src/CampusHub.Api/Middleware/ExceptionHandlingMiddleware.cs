using System.Text.Json;
using CampusHub.Application.Common.Exceptions;
using CampusHub.Domain.Common;
using Microsoft.AspNetCore.Mvc;
using ValidationException = FluentValidation.ValidationException;

namespace CampusHub.Api.Middleware;

/// <summary>
/// One global place that turns exceptions into HTTP responses.
/// Controllers never need try/catch.
///   ValidationException → 400 · NotFoundException → 404 · DomainException → 409 · anything else → 500
/// </summary>
public sealed class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (ValidationException exception)
        {
            var errors = exception.Errors
                .GroupBy(error => ToCamelCase(error.PropertyName))
                .ToDictionary(group => group.Key, group => group.Select(error => error.ErrorMessage).ToArray());

            var problem = new ValidationProblemDetails(errors)
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "One or more fields are invalid.",
            };

            await WriteProblemAsync(context, problem);
        }
        catch (NotFoundException exception)
        {
            await WriteProblemAsync(context, new ProblemDetails
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Not found",
                Detail = exception.Message,
            });
        }
        catch (DomainException exception)
        {
            // Expected business outcome, not a bug: log as a warning with structured data.
            _logger.LogWarning(
                "Business rule violated on {Method} {Path}: {Reason}",
                context.Request.Method,
                context.Request.Path,
                exception.Message);

            await WriteProblemAsync(context, new ProblemDetails
            {
                Status = StatusCodes.Status409Conflict,
                Title = "Business rule violated",
                Detail = exception.Message,
            });
        }
        catch (Exception exception)
        {
            _logger.LogError(exception, "Unhandled error on {Method} {Path}", context.Request.Method, context.Request.Path);

            // Never leak stack traces or internal details to the client.
            await WriteProblemAsync(context, new ProblemDetails
            {
                Status = StatusCodes.Status500InternalServerError,
                Title = "Something went wrong",
                Detail = "An unexpected error occurred. Please try again later.",
            });
        }
    }

    private static string ToCamelCase(string propertyName) =>
        JsonNamingPolicy.CamelCase.ConvertName(propertyName);

    private static async Task WriteProblemAsync(HttpContext context, ProblemDetails problem)
    {
        problem.Instance = context.Request.Path;
        context.Response.StatusCode = problem.Status ?? StatusCodes.Status500InternalServerError;

        // Serialize as the runtime type so ValidationProblemDetails keeps its "errors" field.
        await context.Response.WriteAsJsonAsync(
            problem,
            problem.GetType(),
            options: null,
            contentType: "application/problem+json");
    }
}
