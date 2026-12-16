using Kartly.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace Kartly.Api.Data;

public sealed class CategoryDbContext(DbContextOptions<CategoryDbContext> options) : DbContext(options)
{
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<User> Users => Set<User>();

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

        var user = modelBuilder.Entity<User>();

        user.ToTable("users");

        user.HasKey(item => item.Id);
        user.Property(item => item.Id)
            .HasColumnName("id")
            .HasColumnType("uuid")
            .ValueGeneratedNever();

        user.Property(item => item.Name)
            .HasColumnName("name")
            .HasColumnType("text")
            .IsRequired();

        user.Property(item => item.Email)
            .HasColumnName("email")
            .HasColumnType("text")
            .IsRequired();

        user.Property(item => item.Password)
            .HasColumnName("password")
            .HasColumnType("text")
            .IsRequired();

        user.Property(item => item.CreatedAt)
            .HasColumnName("created_at")
            .HasColumnType("timestamp with time zone")
            .IsRequired();

        user.Property(item => item.UpdatedAt)
            .HasColumnName("updated_at")
            .HasColumnType("timestamp with time zone")
            .IsRequired();

        user.HasIndex(item => item.Email)
            .IsUnique()
            .HasDatabaseName("ux_users_email");

        var product = modelBuilder.Entity<Product>();

        product.ToTable("products", table =>
        {
            table.HasCheckConstraint("ck_products_name_not_empty", "length(btrim(name)) > 0");
            table.HasCheckConstraint("ck_products_image_url_not_empty", "length(btrim(image_url)) > 0");
            table.HasCheckConstraint("ck_products_currency_not_empty", "length(btrim(currency)) > 0");
            table.HasCheckConstraint("ck_products_price_for_stock", "(in_stock = false) OR (price IS NOT NULL)");
        });

        product.HasKey(item => item.Id);
        product.Property(item => item.Id)
            .HasColumnName("id")
            .HasColumnType("uuid")
            .ValueGeneratedNever();

        product.Property(item => item.CategoryId)
            .HasColumnName("category_id")
            .HasColumnType("uuid")
            .IsRequired();

        product.Property(item => item.Name)
            .HasColumnName("name")
            .HasColumnType("text")
            .IsRequired();

        product.Property(item => item.Description)
            .HasColumnName("description")
            .HasColumnType("text")
            .HasDefaultValue(string.Empty)
            .IsRequired();

        product.Property(item => item.Brand)
            .HasColumnName("brand")
            .HasColumnType("text")
            .IsRequired(false);

        product.Property(item => item.ImageUrl)
            .HasColumnName("image_url")
            .HasColumnType("text")
            .IsRequired();

        product.Property(item => item.Price)
            .HasColumnName("price")
            .HasColumnType("numeric")
            .IsRequired(false);

        product.Property(item => item.CompareAtPrice)
            .HasColumnName("compare_at_price")
            .HasColumnType("numeric")
            .IsRequired(false);

        product.Property(item => item.Currency)
            .HasColumnName("currency")
            .HasColumnType("character varying")
            .IsRequired();

        product.Property(item => item.DiscountText)
            .HasColumnName("discount_text")
            .HasColumnType("text")
            .IsRequired(false);

        product.Property(item => item.DiscountPercent)
            .HasColumnName("discount_percent")
            .HasColumnType("integer")
            .IsRequired(false);

        product.Property(item => item.InStock)
            .HasColumnName("in_stock")
            .HasColumnType("boolean")
            .IsRequired();

        product.Property(item => item.Rating)
            .HasColumnName("rating")
            .HasColumnType("numeric(3,2)")
            .IsRequired(false);

        product.Property(item => item.ReviewCount)
            .HasColumnName("review_count")
            .HasColumnType("integer")
            .IsRequired(false);

        product.Property(item => item.Colors)
            .HasColumnName("colors")
            .HasColumnType("jsonb")
            .IsRequired(false);

        product.Property(item => item.Sizes)
            .HasColumnName("sizes")
            .HasColumnType("jsonb")
            .IsRequired(false);

        product.Property(item => item.CreatedAt)
            .HasColumnName("created_at")
            .HasColumnType("timestamp with time zone")
            .IsRequired();

        product.Property(item => item.UpdatedAt)
            .HasColumnName("updated_at")
            .HasColumnType("timestamp with time zone")
            .IsRequired();

        product.HasIndex(item => item.CategoryId)
            .HasDatabaseName("ix_products_category_id");
        product.HasIndex(item => new { item.CategoryId, item.Price, item.Id })
            .HasDatabaseName("ix_products_category_id_price_id");
        product.HasIndex(item => new { item.CategoryId, item.CreatedAt, item.Id })
            .HasDatabaseName("ix_products_category_id_created_at_id");
        product.HasIndex(item => new { item.CategoryId, item.ReviewCount, item.Id })
            .HasDatabaseName("ix_products_category_id_review_count_id");

        product.HasOne(item => item.Category)
            .WithMany()
            .HasForeignKey(item => item.CategoryId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}