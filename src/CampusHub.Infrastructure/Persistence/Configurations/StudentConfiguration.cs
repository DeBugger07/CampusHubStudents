using CampusHub.Domain.Departments;
using CampusHub.Domain.Students;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CampusHub.Infrastructure.Persistence.Configurations;

internal sealed class StudentConfiguration : IEntityTypeConfiguration<Student>
{
    public void Configure(EntityTypeBuilder<Student> builder)
    {
        builder.HasKey(student => student.Id);

        builder.Property(student => student.FirstName).HasMaxLength(50).IsRequired();
        builder.Property(student => student.LastName).HasMaxLength(50).IsRequired();
        builder.Property(student => student.Email).HasMaxLength(150).IsRequired();
        builder.Property(student => student.RollNumber).HasMaxLength(12).IsRequired();
        builder.Property(student => student.Status).HasConversion<string>().HasMaxLength(20);

        builder.Ignore(student => student.FullName);

        builder.HasIndex(student => student.Email).IsUnique();
        builder.HasIndex(student => student.RollNumber).IsUnique();

        // Foreign key without a navigation property keeps the domain model simple.
        builder.HasOne<Department>()
            .WithMany()
            .HasForeignKey(student => student.DepartmentId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
