using CampusHub.Domain.Departments;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CampusHub.Infrastructure.Persistence.Configurations;

internal sealed class DepartmentConfiguration : IEntityTypeConfiguration<Department>
{
    public void Configure(EntityTypeBuilder<Department> builder)
    {
        builder.HasKey(department => department.Id);

        builder.Property(department => department.Name).HasMaxLength(Department.NameMaxLength).IsRequired();
        builder.Property(department => department.Code).HasMaxLength(Department.CodeMaxLength).IsRequired();
        builder.Property(department => department.HeadOfDepartment).HasMaxLength(100).IsRequired();

        builder.HasIndex(department => department.Code).IsUnique();
    }
}
