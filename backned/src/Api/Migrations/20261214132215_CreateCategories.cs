using Kartly.Api.Data;
using Kartly.Api.Entities;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable enable

namespace Kartly.Api.Migrations;

[DbContext(typeof(CategoryDbContext))]
[Migration("20261214132215_CreateCategories")]
public sealed class CreateCategories : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "categories",
            columns: table => new
            {
                id = table.Column<Guid>(type: "uuid", nullable: false),
                name = table.Column<string>(type: "text", nullable: false),
                image_url = table.Column<string>(type: "text", nullable: false),
                discount_text = table.Column<string>(type: "text", nullable: true),
                created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("pk_categories", item => item.id);
                table.CheckConstraint("ck_categories_name_not_empty", "length(btrim(name)) > 0");
                table.CheckConstraint("ck_categories_image_url_not_empty", "length(btrim(image_url)) > 0");
            });

        migrationBuilder.CreateIndex(
            name: "ux_categories_name",
            table: "categories",
            column: "name",
            unique: true);

//         var createdAt = new DateTime(2026, 12, 14, 0, 0, 0, DateTimeKind.Utc);
//         var categories = new (string Name, string Image, string? Discount)[]
//         {
//             ("Kids Wear", "/images/categories/kids-wear.jpg", "UP TO 60% OFF"),
//             ("Men's Footwear", "/images/categories/mens-footwear.jpg", "50-70% OFF"),
//             ("Women's Footwear", "/images/categories/womens-footwear.jpg", "UP TO 50% OFF"),
//             ("Bags, Belts & Wallets", "/images/categories/bags-belts-wallets.jpg", "UP TO 60% OFF"),
//             ("Office Wear", "/images/categories/office-wear.jpg", "40-60% OFF"),
//             ("Men's Ethnic Wear", "/images/categories/mens-ethnic-wear.jpg", "UP TO 50% OFF"),
//             ("Home Decor", "/images/categories/home-decor.jpg", "UP TO 70% OFF"),
//             ("Handbags", "/images/categories/handbags.jpg", "50-70% OFF"),
//             ("Headphones & Speakers", "/images/categories/headphones-speakers.jpg", "UP TO 60% OFF"),
//             ("Jewellery", "/images/categories/jewellery.jpg", "40-70% OFF"),
//             ("Size-Inclusive Styles", "/images/categories/size-inclusive-styles.jpg", null),
//             ("Inclusive Styles", "/images/categories/inclusive-styles.jpg", "UP TO 50% OFF"),
//             ("Ethnic Wear", "/images/categories/ethnic-wear.jpg", "50-70% OFF"),
//             ("Casual Wear", "/images/categories/casual-wear.jpg", "UP TO 60% OFF"),
//             ("Men's Activewear", "/images/categories/mens-activewear.jpg", "40-60% OFF"),
//             ("Women's Activewear", "/images/categories/womens-activewear.jpg", "UP TO 50% OFF"),
//             ("Western Wear", "/images/categories/western-wear.jpg", "50-70% OFF"),
//             ("Sportswear", "/images/categories/sportswear.jpg", "UP TO 60% OFF"),
//             ("Loungewear", "/images/categories/loungewear.jpg", "40-60% OFF"),
//             ("Watches", "/images/categories/watches.jpg", "UP TO 50% OFF"),
//             ("Grooming", "/images/categories/grooming.jpg", "UP TO 60% OFF"),
//             ("Beauty & Makeup", "/images/categories/beauty-makeup.jpg", "50-70% OFF")
//         };

// foreach (var item in categories.Select((category, index) => (category, index)))
// {
//     migrationBuilder.InsertData(
//         table: "categories",
//         columns: new string[]
//         {
//             "id uuid",
//             "name text",
//             "image_url text",
//             "discount_text text",
//             "created_at timestamp with time zone",
//             "updated_at timestamp with time zone"
//         },
//         values: new object[]
//         {
//             new Guid($"10000000-0000-4000-8000-{item.index + 1:000000000000}"),
//             item.category.Name,
//             item.category.Image,
//             item.category.Discount!,
//             createdAt,
//             createdAt
//         });
// }
   
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(name: "categories");
    }
}
