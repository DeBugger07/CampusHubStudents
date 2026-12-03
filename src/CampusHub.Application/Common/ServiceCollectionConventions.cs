using System.Reflection;
using Microsoft.Extensions.DependencyInjection;

namespace CampusHub.Application.Common;

/// <summary>
/// Registers classes by naming convention: <c>StudentService</c> is registered as <c>IStudentService</c>.
/// </summary>
/// <remarks>
/// Why a convention instead of one line per service?
/// 20 teams add units at the same time. If every team had to edit the same registration file,
/// every pull request would conflict. With the convention, a new unit plugs in by adding files only
/// (Open/Closed principle). The trade-off: it is a little "magic", so the rule is documented here.
/// </remarks>
public static class ServiceCollectionConventions
{
    public static IServiceCollection AddScopedByConvention(
        this IServiceCollection services,
        Assembly assembly,
        string classNameSuffix)
    {
        var implementations = assembly
            .GetTypes()
            .Where(type => type is { IsClass: true, IsAbstract: false }
                && type.Name.EndsWith(classNameSuffix, StringComparison.Ordinal));

        foreach (var implementation in implementations)
        {
            var contract = implementation
                .GetInterfaces()
                .FirstOrDefault(contractType => contractType.Name == $"I{implementation.Name}");

            if (contract is not null)
            {
                services.AddScoped(contract, implementation);
            }
        }

        return services;
    }
}
