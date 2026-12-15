using Kartly.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;

#nullable disable

namespace Kartly.Api.Migrations;

[DbContext(typeof(CategoryDbContext))]
public sealed class CategoryDbContextModelSnapshot : ModelSnapshot
{
    protected override void BuildModel(ModelBuilder modelBuilder)
    {
        modelBuilder.HasAnnotation("ProductVersion", "10.0.0");

        var category = modelBuilder.Entity<Kartly.Api.Entities.Category>();
        category.ToTable("categories", table =>
        {
            table.HasCheckConstraint("ck_categories_name_not_empty", "length(btrim(name)) > 0");
            table.HasCheckConstraint("ck_categories_image_url_not_empty", "length(btrim(image_url)) > 0");
        });
        category.HasKey(item => item.Id);
        category.HasIndex(item => item.Name)
            .IsUnique()
            .HasDatabaseName("ux_categories_name");
        category.Property(item => item.Id)
            .HasColumnType("uuid")
            .HasColumnName("id")
            .ValueGeneratedNever();
        category.Property(item => item.Name)
            .IsRequired()
            .HasColumnType("text")
            .HasColumnName("name");
        category.Property(item => item.ImageUrl)
            .IsRequired()
            .HasColumnType("text")
            .HasColumnName("image_url");
        category.Property(item => item.DiscountText)
            .HasColumnType("text")
            .HasColumnName("discount_text");
        category.Property(item => item.CreatedAt)
            .IsRequired()
            .HasColumnType("timestamp with time zone")
            .HasColumnName("created_at");
        category.Property(item => item.UpdatedAt)
            .IsRequired()
            .HasColumnType("timestamp with time zone")
            .HasColumnName("updated_at");
    }
}
