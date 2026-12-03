using CampusHub.Domain.Departments;
using CampusHub.Domain.Students;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace CampusHub.Infrastructure.Persistence;

/// <summary>
/// Fills the in-memory database with realistic demo data on startup.
/// </summary>
public static class DatabaseSeeder
{
    public static async Task SeedDatabaseAsync(this IServiceProvider services, CancellationToken cancellationToken = default)
    {
        using var scope = services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<CampusHubDbContext>();

        if (await dbContext.Set<Department>().AnyAsync(cancellationToken))
        {
            return;
        }

        var mca = new Department("Master of Computer Applications", "MCA", "Dr. Anjali Kulkarni");
        var bca = new Department("Bachelor of Computer Applications", "BCA", "Prof. Ramesh Patil");
        var mba = new Department("Master of Business Administration", "MBA", "Dr. Sameer Deshpande");
        var cse = new Department("Computer Science and Engineering", "CSE", "Dr. Kavita Joshi");
        var ece = new Department("Electronics and Communication", "ECE", "Prof. Imran Shaikh");

        dbContext.Set<Department>().AddRange(mca, bca, mba, cse, ece);

        var students = new List<Student>
        {
            new("Aarav", "Sharma", "aarav.sharma@campushub.edu", "MCA24001", mca.Id, 2),
            new("Ananya", "Iyer", "ananya.iyer@campushub.edu", "MCA24002", mca.Id, 2),
            new("Mohammed", "Faiz", "mohammed.faiz@campushub.edu", "MCA24003", mca.Id, 2),
            new("Sneha", "Kulkarni", "sneha.kulkarni@campushub.edu", "MCA24004", mca.Id, 2),
            new("Rohan", "Desai", "rohan.desai@campushub.edu", "MCA23011", mca.Id, 4),
            new("Fatima", "Mulla", "fatima.mulla@campushub.edu", "MCA23012", mca.Id, 4),
            new("Vikram", "Naik", "vikram.naik@campushub.edu", "BCA24021", bca.Id, 1),
            new("Priya", "Hegde", "priya.hegde@campushub.edu", "BCA24022", bca.Id, 1),
            new("Zoya", "Khan", "zoya.khan@campushub.edu", "BCA22030", bca.Id, 6),
            new("Arjun", "Rao", "arjun.rao@campushub.edu", "MBA24005", mba.Id, 2),
            new("Meera", "Pai", "meera.pai@campushub.edu", "MBA24006", mba.Id, 2),
            new("Karthik", "Reddy", "karthik.reddy@campushub.edu", "CSE21041", cse.Id, 8),
            new("Ishita", "Gupta", "ishita.gupta@campushub.edu", "CSE21042", cse.Id, 8),
            new("Sahil", "Bhat", "sahil.bhat@campushub.edu", "CSE23043", cse.Id, 4),
            new("Neha", "Patil", "neha.patil@campushub.edu", "CSE24044", cse.Id, 2),
            new("Yusuf", "Attar", "yusuf.attar@campushub.edu", "ECE22051", ece.Id, 6),
            new("Divya", "Menon", "divya.menon@campushub.edu", "ECE24052", ece.Id, 2),
            new("Harsh", "Jain", "harsh.jain@campushub.edu", "ECE23053", ece.Id, 4),
        };

        // A few non-active students so the status filters and rules have something to show.
        students.Single(student => student.RollNumber == "CSE21042").Graduate();
        students.Single(student => student.RollNumber == "BCA24022").Suspend();

        dbContext.Set<Student>().AddRange(students);
        await dbContext.SaveChangesAsync(cancellationToken);
    }
}
