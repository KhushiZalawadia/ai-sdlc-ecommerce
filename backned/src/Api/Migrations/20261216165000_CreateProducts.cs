using Kartly.Api.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable enable

namespace Kartly.Api.Migrations;

[DbContext(typeof(CategoryDbContext))]
[Migration("20261216165000_CreateProducts")]
public sealed class CreateProducts : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "products",
            columns: table => new
            {
                id = table.Column<Guid>(type: "uuid", nullable: false),
                category_id = table.Column<Guid>(type: "uuid", nullable: false),
                name = table.Column<string>(type: "text", nullable: false),
                brand = table.Column<string>(type: "text", nullable: true),
                image_url = table.Column<string>(type: "text", nullable: false),
                price = table.Column<decimal>(type: "numeric", nullable: true),
                compare_at_price = table.Column<decimal>(type: "numeric", nullable: true),
                currency = table.Column<string>(type: "character varying", nullable: false),
                discount_text = table.Column<string>(type: "text", nullable: true),
                discount_percent = table.Column<int>(type: "integer", nullable: true),
                in_stock = table.Column<bool>(type: "boolean", nullable: false),
                rating = table.Column<decimal>(type: "numeric(3,2)", nullable: true),
                review_count = table.Column<int>(type: "integer", nullable: true),
                colors = table.Column<string[]>(type: "jsonb", nullable: true),
                sizes = table.Column<string[]>(type: "jsonb", nullable: true),
                created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("pk_products", item => item.id);
                table.CheckConstraint("ck_products_name_not_empty", "length(btrim(name)) > 0");
                table.CheckConstraint("ck_products_image_url_not_empty", "length(btrim(image_url)) > 0");
                table.CheckConstraint("ck_products_currency_not_empty", "length(btrim(currency)) > 0");
                table.CheckConstraint("ck_products_price_for_stock", "(in_stock = false) OR (price IS NOT NULL)");
                table.ForeignKey(
                    name: "fk_products_categories_category_id",
                    column: item => item.category_id,
                    principalTable: "categories",
                    principalColumn: "id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "ix_products_category_id",
            table: "products",
            column: "category_id");
        migrationBuilder.CreateIndex(
            name: "ix_products_category_id_price_id",
            table: "products",
            columns: new[] { "category_id", "price", "id" });
        migrationBuilder.CreateIndex(
            name: "ix_products_category_id_created_at_id",
            table: "products",
            columns: new[] { "category_id", "created_at", "id" });
        migrationBuilder.CreateIndex(
            name: "ix_products_category_id_review_count_id",
            table: "products",
            columns: new[] { "category_id", "review_count", "id" });
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(name: "products");
    }
}
