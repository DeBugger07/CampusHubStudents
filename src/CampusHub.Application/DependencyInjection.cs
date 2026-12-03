using CampusHub.Application.Common;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace CampusHub.Application;

/// <summary>
/// Each layer registers its own services. Program.cs only calls AddApplication().
/// </summary>
public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        var assembly = typeof(DependencyInjection).Assembly;

        // Finds every AbstractValidator<T> in this project.
        services.AddValidatorsFromAssembly(assembly, includeInternalTypes: true);

        // Finds every XyzService that implements IXyzService.
        services.AddScopedByConvention(assembly, "Service");

        return services;
    }
}
