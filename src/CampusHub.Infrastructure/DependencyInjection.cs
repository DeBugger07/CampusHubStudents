using CampusHub.Application.Common;
using CampusHub.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace CampusHub.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        // In-memory database: zero setup for the lab. Swapping to SQL Server is a change in THIS file only.
        var databaseName = configuration["Database:Name"] ?? "CampusHub";
        services.AddDbContext<CampusHubDbContext>(options => options.UseInMemoryDatabase(databaseName));

        // Finds every XyzRepository that implements IXyzRepository.
        services.AddScopedByConvention(typeof(DependencyInjection).Assembly, "Repository");

        return services;
    }
}
