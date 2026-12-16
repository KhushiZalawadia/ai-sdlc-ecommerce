using Kartly.Api.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable enable

namespace Kartly.Api.Migrations;

[DbContext(typeof(CategoryDbContext))]
[Migration("20261216183400_AddProductDescription")]
public sealed class AddProductDescription : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "description",
            table: "products",
            type: "text",
            nullable: false,
            defaultValue: "");

        migrationBuilder.Sql(
            "UPDATE products SET description = 'Lorem Ipsum';");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "description",
            table: "products");
    }
}
