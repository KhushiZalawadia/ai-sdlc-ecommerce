using Kartly.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Kartly.Api.Data;

public sealed class CategoryDbContext(DbContextOptions<CategoryDbContext> options) : DbContext(options)
{
    public DbSet<Category> Categories => Set<Category>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var category = modelBuilder.Entity<Category>();

        category.ToTable("categories", table =>
        {
            table.HasCheckConstraint("ck_categories_name_not_empty", "length(btrim(name)) > 0");
            table.HasCheckConstraint("ck_categories_image_url_not_empty", "length(btrim(image_url)) > 0");
        });

        category.HasKey(item => item.Id);
        category.Property(item => item.Id)
            .HasColumnName("id")
            .HasColumnType("uuid")
            .ValueGeneratedNever();

        category.Property(item => item.Name)
            .HasColumnName("name")
            .HasColumnType("text")
            .IsRequired();

        category.HasIndex(item => item.Name)
            .IsUnique()
            .HasDatabaseName("ux_categories_name");

        category.Property(item => item.ImageUrl)
            .HasColumnName("image_url")
            .HasColumnType("text")
            .IsRequired();

        category.Property(item => item.DiscountText)
            .HasColumnName("discount_text")
            .HasColumnType("text")
            .IsRequired(false);

        category.Property(item => item.CreatedAt)
            .HasColumnName("created_at")
            .HasColumnType("timestamp with time zone")
            .IsRequired();

        category.Property(item => item.UpdatedAt)
            .HasColumnName("updated_at")
            .HasColumnType("timestamp with time zone")
            .IsRequired();
    }
}