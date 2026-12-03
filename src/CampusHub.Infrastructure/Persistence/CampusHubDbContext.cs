using Microsoft.EntityFrameworkCore;

namespace CampusHub.Infrastructure.Persistence;

/// <summary>
/// The EF Core database context.
/// </summary>
/// <remarks>
/// There are no DbSet properties on purpose. Every IEntityTypeConfiguration in this project is picked
/// up automatically, and repositories use <c>Set&lt;T&gt;()</c>. So a new unit never edits this file,
/// which keeps 20 parallel pull requests free of merge conflicts.
/// </remarks>
public sealed class CampusHubDbContext : DbContext
{
    public CampusHubDbContext(DbContextOptions<CampusHubDbContext> options)
        : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(CampusHubDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }
}
